import test from "node:test";
import assert from "node:assert/strict";
import { giftFinderClient } from "../src/services/gift-finder-client.ts";
import { GiftApiError } from "../src/services/gift-api-error.ts";

const originalFetch = globalThis.fetch;

const validRequest = {
  recipientName: "Hamza",
  relationship: "Friend",
  interests: ["Gaming", "Tech"],
  budget: { min: 50, max: 150, currency: "USD" },
  notes: "Loves both code and games.",
};

const validResponse = {
  requestId: "5f1c2a9e-8f3b-4f6a-9d21-3c0b7e6a1f42",
  generatedAt: "2026-12-13T00:00:00.000Z",
  gifts: [
    { id: "gift-1", title: "Mechanical keyboard", priceEstimate: { amount: 90, currency: "USD" }, description: "Compact board.", whyItFits: "He codes daily.", elfScores: { oliver: 9, rosie: 6, ziggy: 5 } },
    { id: "gift-2", title: "Custom keycap set", priceEstimate: { amount: 55, currency: "USD" }, description: "Hand-painted caps.", whyItFits: "Personal touch.", elfScores: { oliver: 6, rosie: 9, ziggy: 7 } },
    { id: "gift-3", title: "Desk cable organizer", priceEstimate: { amount: 30, currency: "USD" }, description: "Keeps the desk tidy.", whyItFits: "Gaming setup chaos.", elfScores: { oliver: 10, rosie: 4, ziggy: 6 } },
  ],
  debate: [
    { elf: "oliver", argument: "A keyboard is the tool he uses every day.", favoredGiftId: "gift-1" },
    { elf: "rosie", argument: "Oliver, a painted keycap set feels personal.", favoredGiftId: "gift-2" },
    { elf: "ziggy", argument: "Rosie, cables everywhere - chaos organizer!", favoredGiftId: "gift-3" },
  ],
  verdict: { giftId: "gift-1", giftTitle: "Mechanical keyboard", reason: "Oliver is right: it is used daily.", runnerUpId: "gift-2" },
  meta: { model: "openai/gpt-oss-20b", promptVersion: "1.3.0", latencyMs: 1157 },
};

function mockFetch(handler) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    return handler(url, init, calls.length);
  };
  return calls;
}

function restoreFetch() {
  globalThis.fetch = originalFetch;
}

function jsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

function errorEnvelope(code, message, details) {
  return { error: { code, message, ...(details ? { details } : {}) } };
}

function hangingFetch() {
  return (url, init) =>
    new Promise((resolve, reject) => {
      init.signal.addEventListener("abort", () => {
        const error = new Error("aborted");
        error.name = "AbortError";
        reject(error);
      });
    });
}

test("valid response is parsed and returned", async (t) => {
  mockFetch(() => jsonResponse(validResponse));
  t.after(restoreFetch);
  const result = await giftFinderClient.submitGiftRequest(validRequest);
  assert.deepEqual(result, validResponse);
});

test("sends POST to /api/gifts with JSON headers and body", async (t) => {
  const calls = mockFetch(() => jsonResponse(validResponse));
  t.after(restoreFetch);
  await giftFinderClient.submitGiftRequest(validRequest);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/api/gifts");
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.headers["Content-Type"], "application/json");
  assert.equal(calls[0].init.cache, "no-store");
  assert.deepEqual(JSON.parse(calls[0].init.body), validRequest);
});

test("invalid response structure is rejected", async (t) => {
  mockFetch(() => jsonResponse({ ...validResponse, gifts: [] }));
  t.after(restoreFetch);
  await assert.rejects(
    () => giftFinderClient.submitGiftRequest(validRequest),
    (error) => error instanceof GiftApiError && error.code === "INVALID_RESPONSE",
  );
});

test("malformed JSON response is rejected", async (t) => {
  mockFetch(() => new Response("{not json", { status: 200 }));
  t.after(restoreFetch);
  await assert.rejects(
    () => giftFinderClient.submitGiftRequest(validRequest),
    (error) => error.code === "INVALID_RESPONSE",
  );
});

test("empty response is rejected", async (t) => {
  mockFetch(() => new Response("", { status: 200 }));
  t.after(restoreFetch);
  await assert.rejects(
    () => giftFinderClient.submitGiftRequest(validRequest),
    (error) => error.code === "INVALID_RESPONSE",
  );
});

test("HTTP 400 preserves safe field-validation details", async (t) => {
  const details = [{ path: "interests", message: "Add at least one interest" }];
  mockFetch(() => jsonResponse(errorEnvelope("INVALID_INPUT", "A couple of details need fixing.", details), 400));
  t.after(restoreFetch);
  await assert.rejects(
    () => giftFinderClient.submitGiftRequest(validRequest),
    (error) => {
      assert.equal(error.code, "INVALID_INPUT");
      assert.equal(error.status, 400);
      assert.deepEqual(error.details, details);
      assert.equal(error.message, "Please check the recipient information.");
      return true;
    },
  );
});

test("HTTP 429 exposes Retry-After seconds", async (t) => {
  mockFetch(() =>
    jsonResponse(errorEnvelope("RATE_LIMITED", "Too many requests."), 429, { "Retry-After": "42" }),
  );
  t.after(restoreFetch);
  await assert.rejects(
    () => giftFinderClient.submitGiftRequest(validRequest),
    (error) => {
      assert.equal(error.code, "RATE_LIMITED");
      assert.equal(error.status, 429);
      assert.equal(error.retryAfterSeconds, 42);
      return true;
    },
  );
});

test("HTTP 500 maps to INTERNAL_ERROR", async (t) => {
  mockFetch(() => jsonResponse(errorEnvelope("INTERNAL_ERROR", "Unexpected."), 500));
  t.after(restoreFetch);
  await assert.rejects(
    () => giftFinderClient.submitGiftRequest(validRequest),
    (error) => error.code === "INTERNAL_ERROR" && error.status === 500,
  );
});

test("HTTP 502 maps to INVALID_MODEL_OUTPUT from the envelope", async (t) => {
  mockFetch(() => jsonResponse(errorEnvelope("INVALID_MODEL_OUTPUT", "Bad output."), 502));
  t.after(restoreFetch);
  await assert.rejects(
    () => giftFinderClient.submitGiftRequest(validRequest),
    (error) => error.code === "INVALID_MODEL_OUTPUT" && error.status === 502,
  );
});

test("HTTP 502 without an envelope falls back to UPSTREAM_ERROR", async (t) => {
  mockFetch(() => new Response("Bad Gateway", { status: 502 }));
  t.after(restoreFetch);
  await assert.rejects(
    () => giftFinderClient.submitGiftRequest(validRequest),
    (error) => error.code === "UPSTREAM_ERROR" && error.status === 502,
  );
});

test("HTTP 503 maps to CONFIG_ERROR", async (t) => {
  mockFetch(() => jsonResponse(errorEnvelope("CONFIG_ERROR", "Unavailable."), 503));
  t.after(restoreFetch);
  await assert.rejects(
    () => giftFinderClient.submitGiftRequest(validRequest),
    (error) => error.code === "CONFIG_ERROR" && error.status === 503,
  );
});

test("HTTP 504 maps to UPSTREAM_TIMEOUT", async (t) => {
  mockFetch(() => jsonResponse(errorEnvelope("UPSTREAM_TIMEOUT", "Timeout."), 504));
  t.after(restoreFetch);
  await assert.rejects(
    () => giftFinderClient.submitGiftRequest(validRequest),
    (error) => error.code === "UPSTREAM_TIMEOUT" && error.status === 504,
  );
});

test("network failure maps to NETWORK_ERROR without retry", async (t) => {
  const calls = mockFetch(() => {
    throw new TypeError("Failed to fetch");
  });
  t.after(restoreFetch);
  await assert.rejects(
    () => giftFinderClient.submitGiftRequest(validRequest),
    (error) => error.code === "NETWORK_ERROR",
  );
  assert.equal(calls.length, 1);
});

test("request timeout maps to REQUEST_TIMEOUT", async (t) => {
  mockFetch(hangingFetch());
  t.after(restoreFetch);
  await assert.rejects(
    () => giftFinderClient.submitGiftRequest(validRequest, { timeoutMs: 10 }),
    (error) => error.code === "REQUEST_TIMEOUT",
  );
});

test("external cancellation maps to REQUEST_CANCELLED", async (t) => {
  mockFetch(hangingFetch());
  t.after(restoreFetch);
  const controller = new AbortController();
  setTimeout(() => controller.abort(), 5);
  await assert.rejects(
    () => giftFinderClient.submitGiftRequest(validRequest, { signal: controller.signal }),
    (error) => error.code === "REQUEST_CANCELLED",
  );
});

test("already-aborted signal rejects before calling fetch", async (t) => {
  const calls = mockFetch(() => jsonResponse(validResponse));
  t.after(restoreFetch);
  await assert.rejects(
    () => giftFinderClient.submitGiftRequest(validRequest, { signal: AbortSignal.abort() }),
    (error) => error.code === "REQUEST_CANCELLED",
  );
  assert.equal(calls.length, 0);
});

test("does not retry expensive requests automatically", async (t) => {
  const calls = mockFetch(() => jsonResponse(errorEnvelope("UPSTREAM_ERROR", "Nope."), 502));
  t.after(restoreFetch);
  await assert.rejects(() => giftFinderClient.submitGiftRequest(validRequest));
  assert.equal(calls.length, 1);
});

test("Unicode dialogue is preserved exactly", async (t) => {
  const unicode = structuredClone(validResponse);
  unicode.debate[0].argument = "It’s Hamza’s keyboard — obviously.";
  unicode.verdict.reason = "Santa’s ruling: “useful, personal” — done.";
  mockFetch(() => jsonResponse(unicode));
  t.after(restoreFetch);
  const result = await giftFinderClient.submitGiftRequest(validRequest);
  assert.equal(result.debate[0].argument, "It’s Hamza’s keyboard — obviously.");
  assert.equal(result.verdict.reason, "Santa’s ruling: “useful, personal” — done.");
});

test("cleans up the timeout timer and external abort listener", async (t) => {
  const calls = mockFetch(() => jsonResponse(validResponse));
  t.after(restoreFetch);
  let added = 0;
  let removed = 0;
  const fakeSignal = {
    aborted: false,
    addEventListener: () => {
      added += 1;
    },
    removeEventListener: () => {
      removed += 1;
    },
  };
  await giftFinderClient.submitGiftRequest(validRequest, { signal: fakeSignal, timeoutMs: 10 });
  assert.equal(added, 1);
  assert.equal(removed, 1);
  const fetchSignal = calls[0].init.signal;
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(fetchSignal.aborted, false, "timeout timer must be cleared after completion");
});
