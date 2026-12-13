import test from "node:test";
import assert from "node:assert/strict";
import {
  buildSharePayload,
  buildVerdictText,
  clampScore,
  formatEstimate,
  resolveRunnerUp,
  resolveWinner,
  scorePercent,
} from "../src/components/verdict/verdict-share.ts";
import { mockCourtResponse } from "../src/store/mock-court-fixture.ts";

const response = mockCourtResponse;

function withVerdict(patch) {
  return { ...response, verdict: { ...response.verdict, ...patch } };
}

function normalizeSpaces(value) {
  return value.replace(/\u00a0/g, " ");
}

test("resolves the winner from verdict.giftId, not the first gift", () => {
  const winner = resolveWinner(response);
  assert.ok(winner);
  assert.equal(winner.id, response.verdict.giftId);
  assert.notEqual(winner.id, response.gifts[0].id);
});

test("resolves the runner-up from verdict.runnerUpId", () => {
  const runnerUp = resolveRunnerUp(response);
  assert.ok(runnerUp);
  assert.equal(runnerUp.id, response.verdict.runnerUpId);
});

test("hides the runner-up when the id is missing or unresolvable", () => {
  assert.equal(resolveRunnerUp(withVerdict({ runnerUpId: "" })), undefined);
  assert.equal(resolveRunnerUp(withVerdict({ runnerUpId: "gift-not-there" })), undefined);
});

test("hides the runner-up when it duplicates the winner", () => {
  assert.equal(resolveRunnerUp(withVerdict({ runnerUpId: response.verdict.giftId })), undefined);
});

test("returns undefined for a missing winner so the UI can fall back", () => {
  assert.equal(resolveWinner(withVerdict({ giftId: "gift-not-there" })), undefined);
  const text = buildVerdictText({ recipientName: "Hamza", response: withVerdict({ giftId: "gift-not-there" }) });
  assert.match(text, /unavailable/i);
});

test("formats every supported currency", () => {
  assert.equal(formatEstimate(75, "USD"), "$75");
  assert.equal(formatEstimate(38, "GBP"), "£38");
  assert.equal(formatEstimate(38.5, "EUR"), "€38.50");
  assert.equal(normalizeSpaces(formatEstimate(7000, "PKR")), "PKR 7,000");
});

test("maps and clamps elf scores to the 0-10 schema range", () => {
  assert.equal(scorePercent(0), 0);
  assert.equal(scorePercent(5), 50);
  assert.equal(scorePercent(10), 100);
  assert.equal(scorePercent(-3), 0);
  assert.equal(scorePercent(15), 100);
  assert.equal(clampScore(-2), 0);
  assert.equal(clampScore(7.6), 8);
  assert.equal(clampScore(99), 10);
});

test("copy text includes the verdict and excludes internal or private data", () => {
  const text = buildVerdictText({ recipientName: "Hamza", response });
  const winner = resolveWinner(response);

  assert.ok(winner);
  assert.match(text, /ElfCourt AI/);
  assert.match(text, /Hamza/);
  assert.ok(text.includes(winner.title));
  assert.ok(text.includes(formatEstimate(winner.priceEstimate.amount, winner.priceEstimate.currency)));
  assert.ok(text.includes(response.verdict.reason));
  assert.match(text, /estimates/i);

  assert.ok(!text.includes(response.requestId));
  assert.ok(!text.includes(response.meta.model));
  assert.ok(!text.includes(response.meta.promptVersion));
  assert.ok(!text.includes("gift-arduino-starter-kit"));
  assert.ok(!text.includes(response.debate[0].argument));
});

test("private notes can never leak into copy or share text", () => {
  const secret = "She is planning a surprise proposal - do not mention.";
  const args = { recipientName: "Hamza", response, notes: secret, submittedRequest: { notes: secret } };
  const text = buildVerdictText(args);
  const payload = buildSharePayload(args);
  assert.ok(!text.includes("proposal"));
  assert.ok(!payload.text.includes("proposal"));
  assert.ok(!payload.title.includes("proposal"));
});

test("share payload is titled and contains the same clean text", () => {
  const payload = buildSharePayload({ recipientName: "Hamza", response });
  assert.match(payload.title, /ElfCourt AI/);
  assert.match(payload.title, /Hamza/);
  assert.equal(payload.text, buildVerdictText({ recipientName: "Hamza", response }));
});

test("Unicode characters are preserved exactly", () => {
  const unicodeResponse = {
    ...response,
    verdict: {
      ...response.verdict,
      reason: "Santa’s ruling — “build something” — stands.",
    },
  };
  const text = buildVerdictText({ recipientName: "Amina’s family", response: unicodeResponse });
  assert.ok(text.includes("Amina’s family"));
  assert.ok(text.includes("Santa’s ruling — “build something” — stands."));
});
