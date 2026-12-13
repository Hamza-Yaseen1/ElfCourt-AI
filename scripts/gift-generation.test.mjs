import test from "node:test";
import assert from "node:assert/strict";
import { createGiftGenerationController } from "../src/hooks/use-gift-generation.ts";
import { GiftApiError } from "../src/services/gift-api-error.ts";
import { useCourtStore } from "../src/store/court-store.ts";
import { useGiftFinderStore } from "../src/store/gift-finder-store.ts";

const requestA = {
  recipientName: "Hamza",
  relationship: "Friend",
  interests: ["Gaming", "Tech"],
  budget: { min: 50, max: 150, currency: "USD" },
};

const requestB = { ...requestA, recipientName: "Amina", budget: { min: 3000, max: 9000, currency: "PKR" } };

const validResponse = {
  requestId: "req-1",
  generatedAt: "2026-12-13T00:00:00.000Z",
  gifts: [
    { id: "gift-1", title: "Mechanical keyboard", priceEstimate: { amount: 90, currency: "USD" }, description: "Board.", whyItFits: "Codes daily.", elfScores: { oliver: 9, rosie: 6, ziggy: 5 } },
    { id: "gift-2", title: "Keycap set", priceEstimate: { amount: 55, currency: "USD" }, description: "Caps.", whyItFits: "Personal.", elfScores: { oliver: 6, rosie: 9, ziggy: 7 } },
    { id: "gift-3", title: "Cable organizer", priceEstimate: { amount: 30, currency: "USD" }, description: "Tidy.", whyItFits: "Desk chaos.", elfScores: { oliver: 10, rosie: 4, ziggy: 6 } },
  ],
  debate: [
    { elf: "oliver", argument: "Daily tool.", favoredGiftId: "gift-1" },
    { elf: "rosie", argument: "Oliver, personal matters.", favoredGiftId: "gift-2" },
    { elf: "ziggy", argument: "Rosie, cables!", favoredGiftId: "gift-3" },
  ],
  verdict: { giftId: "gift-1", giftTitle: "Mechanical keyboard", reason: "Used daily.", runnerUpId: "gift-2" },
  meta: { model: "openai/gpt-oss-20b", promptVersion: "1.3.0", latencyMs: 1000 },
};

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function createHarness(clientImpl) {
  const events = [];
  const statuses = [];
  const errors = [];
  const deps = {
    submitGiftRequest: clientImpl,
    clearResults: () => events.push("clearResults"),
    setSubmittedRequest: (request) => events.push(["setSubmittedRequest", request]),
    startGeneration: () => events.push("startGeneration"),
    setGiftResponse: (response) => events.push(["setGiftResponse", response]),
    setCourtError: (message) => events.push(["setCourtError", message]),
    setStatus: (status) => statuses.push(status),
    setError: (error) => errors.push(error),
  };
  return { deps, events, statuses, errors };
}

test("successful generation stores the response and reports success", async () => {
  const { deps, events, statuses } = createHarness(async () => validResponse);
  const controller = createGiftGenerationController(deps);
  const result = await controller.generate(requestA);

  assert.deepEqual(result, validResponse);
  assert.deepEqual(events.slice(0, 4), [
    "clearResults",
    ["setSubmittedRequest", requestA],
    "startGeneration",
    ["setGiftResponse", validResponse],
  ]);
  assert.deepEqual(statuses, ["loading", "success"]);
});

test("stale first response cannot overwrite the newer request", async () => {
  const pending = [];
  const harness = createHarness((request, options) => {
    const d = deferred();
    pending.push({ request, options, d });
    return d.promise;
  });
  const controller = createGiftGenerationController(harness.deps);

  const first = controller.generate(requestA);
  const second = controller.generate(requestB);

  assert.equal(pending[0].options.signal.aborted, true, "starting a new request aborts the old one");

  pending[1].d.resolve(validResponse);
  await second;
  pending[0].d.resolve({ ...validResponse, requestId: "stale" });
  await first;

  const stored = harness.events.filter((e) => Array.isArray(e) && e[0] === "setGiftResponse");
  assert.equal(stored.length, 1);
  assert.equal(stored[0][1].requestId, "req-1");
});

test("cancellation aborts the request without an alarming error", async () => {
  const pending = [];
  const harness = createHarness((request, options) => {
    const d = deferred();
    pending.push({ options, d });
    return d.promise;
  });
  const controller = createGiftGenerationController(harness.deps);

  const inFlight = controller.generate(requestA);
  controller.cancel();

  assert.equal(pending[0].options.signal.aborted, true);
  assert.equal(harness.statuses.at(-1), "cancelled");

  pending[0].d.reject(new GiftApiError({ code: "REQUEST_CANCELLED" }));
  await inFlight;

  assert.equal(harness.errors.at(-1), null, "cancellation must not set an error");
  assert.equal(harness.statuses.at(-1), "cancelled");
});

test("timeout from the client surfaces as a typed error state", async () => {
  const harness = createHarness(async () => {
    throw new GiftApiError({ code: "REQUEST_TIMEOUT" });
  });
  const controller = createGiftGenerationController(harness.deps);
  await controller.generate(requestA);

  assert.equal(harness.statuses.at(-1), "error");
  assert.equal(harness.errors.at(-1).code, "REQUEST_TIMEOUT");
  assert.ok(harness.events.some((e) => Array.isArray(e) && e[0] === "setCourtError"));
});

test("rate-limit error preserves retryAfterSeconds", async () => {
  const harness = createHarness(async () => {
    throw new GiftApiError({ code: "RATE_LIMITED", status: 429, retryAfterSeconds: 42 });
  });
  const controller = createGiftGenerationController(harness.deps);
  await controller.generate(requestA);
  assert.equal(harness.errors.at(-1).code, "RATE_LIMITED");
  assert.equal(harness.errors.at(-1).retryAfterSeconds, 42);
});

test("explicit retry reuses the last request and recovers from an error", async () => {
  let calls = 0;
  const harness = createHarness(async () => {
    calls += 1;
    if (calls === 1) throw new GiftApiError({ code: "UPSTREAM_ERROR", status: 502 });
    return validResponse;
  });
  const controller = createGiftGenerationController(harness.deps);

  await controller.generate(requestA);
  assert.equal(harness.statuses.at(-1), "error");

  const result = await controller.retry();
  assert.deepEqual(result, validResponse);
  assert.equal(calls, 2);
  assert.equal(harness.statuses.at(-1), "success");
});

test("no automatic retry happens on failure", async () => {
  let calls = 0;
  const harness = createHarness(async () => {
    calls += 1;
    throw new GiftApiError({ code: "UPSTREAM_ERROR", status: 502 });
  });
  const controller = createGiftGenerationController(harness.deps);
  await controller.generate(requestA);
  assert.equal(calls, 1);
});

test("form answers are preserved after a failure", async () => {
  useGiftFinderStore.getState().reset();
  useGiftFinderStore.getState().updateDraft({ recipientName: "Hamza", interests: ["Gaming"] });
  const harness = createHarness(async () => {
    throw new GiftApiError({ code: "NETWORK_ERROR" });
  });
  const controller = createGiftGenerationController(harness.deps);
  await controller.generate(requestA);

  const draft = useGiftFinderStore.getState().draft;
  assert.equal(draft.recipientName, "Hamza");
  assert.deepEqual(draft.interests, ["Gaming"]);
  useGiftFinderStore.getState().reset();
});

test("dispose aborts an unfinished request", async () => {
  const pending = [];
  const harness = createHarness((request, options) => {
    const d = deferred();
    pending.push({ options, d });
    return d.promise;
  });
  const controller = createGiftGenerationController(harness.deps);
  const inFlight = controller.generate(requestA);
  controller.dispose();
  assert.equal(pending[0].options.signal.aborted, true);
  pending[0].d.reject(new GiftApiError({ code: "REQUEST_CANCELLED" }));
  await inFlight;
});

test("court store integration: previous results cleared, then debating at index zero", async () => {
  const court = useCourtStore.getState();
  court.startNewSearch();
  court.setSubmittedRequest(requestA);
  court.startGeneration();
  court.setGiftResponse(validResponse);
  assert.equal(useCourtStore.getState().phase, "debating");

  const harness = createHarness(async () => ({ ...validResponse, requestId: "req-2" }));
  const controller = createGiftGenerationController({
    ...harness.deps,
    clearResults: () => useCourtStore.getState().clearResults(),
    setSubmittedRequest: (r) => useCourtStore.getState().setSubmittedRequest(r),
    startGeneration: () => useCourtStore.getState().startGeneration(),
    setGiftResponse: (r) => useCourtStore.getState().setGiftResponse(r),
    setCourtError: (m) => useCourtStore.getState().setError(m),
  });

  const inFlight = controller.generate(requestB);
  assert.equal(useCourtStore.getState().giftResponse, null, "previous results must be cleared");
  assert.equal(useCourtStore.getState().phase, "loading");

  await inFlight;
  const state = useCourtStore.getState();
  assert.equal(state.phase, "debating");
  assert.equal(state.currentDebateIndex, 0);
  assert.equal(state.giftResponse.requestId, "req-2");
  assert.equal(state.submittedRequest.recipientName, "Amina");
  useCourtStore.getState().startNewSearch();
});

test("court store ignores responses outside the loading phase", () => {
  const court = useCourtStore.getState();
  court.startNewSearch();
  court.setGiftResponse(validResponse);
  assert.equal(useCourtStore.getState().giftResponse, null);
  assert.equal(useCourtStore.getState().phase, "idle");
});
