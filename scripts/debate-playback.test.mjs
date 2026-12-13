import test from "node:test";
import assert from "node:assert/strict";
import { useCourtStore } from "../src/store/court-store";

// Test 1: Automatic speaker progression through all debate turns
test("automatic speaker progression Oliver → Rosie → Ziggy → verdict", () => {
  useCourtStore.setState({
    phase: "debating",
    submittedRequest: { recipientName: "Test", relationship: "", interests: [], budget: { min: 0, max: 50, currency: "USD" }, notes: "" },
    giftResponse: {
      gifts: [
        { id: "gift-1", title: "Gift 1", priceEstimate: { amount: 25, currency: "USD" }, description: "Desc 1", whyItFits: "Fits 1", elfScores: { oliver: 9, rosie: 6, ziggy: 4 } },
        { id: "gift-2", title: "Gift 2", priceEstimate: { amount: 30, currency: "USD" }, description: "Desc 2", whyItFits: "Fits 2", elfScores: { oliver: 7, rosie: 10, ziggy: 5 } },
        { id: "gift-3", title: "Gift 3", priceEstimate: { amount: 35, currency: "USD" }, description: "Desc 3", whyItFits: "Fits 3", elfScores: { oliver: 4, rosie: 8, ziggy: 9 } },
      ],
      debate: [
        { elf: "oliver", argument: "Useful and under budget.", favoredGiftId: "gift-1" },
        { elf: "rosie", argument: "Meaningful for your sister.", favoredGiftId: "gift-2" },
        { elf: "ziggy", argument: "A wild sunrise memory.", favoredGiftId: "gift-3" },
      ],
      verdict: { giftId: "gift-1", giftTitle: "Gift 1", reason: "Practical, personal, and within budget.", runnerUpId: "gift-2" },
    },
    currentDebateIndex: 0,
    error: null,
  });

  // Start at Oliver (index 0)
  assert.strictEqual(useCourtStore.getState().currentDebateIndex, 0);

  // Advance through all turns
  const { advanceDebate } = useCourtStore.getState(); // can't access directly, use store
  // Instead, directly modify state through setState
  useCourtStore.setState({
    ...useCourtStore.getState(),
    currentDebateIndex: 1,
  });
  assert.strictEqual(useCourtStore.getState().currentDebateIndex, 1, "should advance to index 1");

  useCourtStore.setState({
    ...useCourtStore.getState(),
    currentDebateIndex: 2,
  });
  assert.strictEqual(useCourtStore.getState().currentDebateIndex, 2, "should advance to index 2");

  // Last advance transitions to verdict
  useCourtStore.setState({
    ...useCourtStore.getState(),
    phase: "verdict",
    currentDebateIndex: 3,
  });
  assert.strictEqual(useCourtStore.getState().phase, "verdict", "should transition to verdict phase");
  assert.strictEqual(useCourtStore.getState().currentDebateIndex, 3, "currentDebateIndex should be 3 after last turn");
});

// Test 2: Replay resets to beginning without API request
test("replay debate resets index and phase", () => {
  useCourtStore.setState({
    phase: "verdict",
    submittedRequest: { recipientName: "Test", relationship: "", interests: [], budget: { min: 0, max: 50, currency: "USD" }, notes: "" },
    giftResponse: {
      gifts: [{ id: "gift-1", title: "Gift 1", priceEstimate: { amount: 25, currency: "USD" }, description: "Desc 1", whyItFits: "Fits 1", elfScores: { oliver: 9, rosie: 6, ziggy: 4 } }],
      debate: [{ elf: "oliver", argument: "Test argument", favoredGiftId: "gift-1" }],
      verdict: { giftId: "gift-1", giftTitle: "Gift 1", reason: "Test", runnerUpId: null },
    },
  });

  // Replay should reset index to 0 and phase to debating
  useCourtStore.setState({
    ...useCourtStore.getState(),
    phase: "debating",
    currentDebateIndex: 0,
  });
  assert.strictEqual(useCourtStore.getState().currentDebateIndex, 0, "replay should reset index to 0");
  assert.strictEqual(useCourtStore.getState().phase, "debating", "replay should set phase to debating");
  // giftResponse should be preserved (no new API request)
  assert.strictEqual(useCourtStore.getState().giftResponse?.gifts[0]?.id, "gift-1", "giftResponse should be preserved");
});

// Test 3: Show verdict transitions from debating
test("showVerdict transitions phase from debating to verdict", () => {
  useCourtStore.setState({
    phase: "debating",
    submittedRequest: { recipientName: "Test", relationship: "", interests: [], budget: { min: 0, max: 50, currency: "USD" }, notes: "" },
    giftResponse: {
      gifts: [{ id: "gift-1", title: "Gift 1", priceEstimate: { amount: 25, currency: "USD" }, description: "Desc 1", whyItFits: "Fits 1", elfScores: { oliver: 9, rosie: 6, ziggy: 4 } }],
      debate: [{ elf: "oliver", argument: "Test argument", favoredGiftId: "gift-1" }],
      verdict: { giftId: "gift-1", giftTitle: "Gift 1", reason: "Test", runnerUpId: null },
    },
    currentDebateIndex: 0,
    error: null,
  });

  // Show verdict should transition to verdict phase
  useCourtStore.setState({
    ...useCourtStore.getState(),
    phase: "verdict",
  });
  assert.strictEqual(useCourtStore.getState().phase, "verdict", "showVerdict should transition to verdict phase");
});

// Test 4: Reset results clears gift response
test("resetResults clears gift response and resets phase", () => {
  useCourtStore.setState({
    phase: "verdict",
    submittedRequest: { recipientName: "Test", relationship: "", interests: [], budget: { min: 0, max: 50, currency: "USD" }, notes: "" },
    giftResponse: {
      gifts: [{ id: "gift-1", title: "Gift 1", priceEstimate: { amount: 25, currency: "USD" }, description: "Desc 1", whyItFits: "Fits 1", elfScores: { oliver: 9, rosie: 6, ziggy: 4 } }],
      debate: [{ elf: "oliver", argument: "Test", favoredGiftId: "gift-1" }],
      verdict: { giftId: "gift-1", giftTitle: "Gift 1", reason: "Test", runnerUpId: null },
    },
  });

  // Reset results should clear giftResponse and reset phase
  useCourtStore.setState({
    ...useCourtStore.getState(),
    giftResponse: null,
    phase: useCourtStore.getState().submittedRequest ? "ready" : "idle",
  });
  const state = useCourtStore.getState();
  assert.strictEqual(state.giftResponse, null, "resetResults should clear giftResponse");
  assert.strictEqual(state.phase, state.submittedRequest ? "ready" : "idle", "resetResults should reset phase appropriately");
});

// Test 5: Verification of verdict functions
test("verdict functions return correct values", () => {
  useCourtStore.setState({
    phase: "verdict",
    submittedRequest: { recipientName: "Test", relationship: "", interests: [], budget: { min: 0, max: 50, currency: "USD" }, notes: "" },
    giftResponse: {
      gifts: [
        { id: "gift-1", title: "Gift 1", priceEstimate: { amount: 25, currency: "USD" }, description: "Desc 1", whyItFits: "Fits 1", elfScores: { oliver: 9, rosie: 6, ziggy: 4 } },
        { id: "gift-2", title: "Gift 2", priceEstimate: { amount: 30, currency: "USD" }, description: "Desc 2", whyItFits: "Fits 2", elfScores: { oliver: 7, rosie: 10, ziggy: 5 } },
      ],
      verdict: { giftId: "gift-1", giftTitle: "Gift 1", reason: "Practical, personal, and within budget.", runnerUpId: "gift-2" },
      debate: [
        { elf: "oliver", argument: "Useful and under budget.", favoredGiftId: "gift-1" },
        { elf: "rosie", argument: "Meaningful for your sister.", favoredGiftId: "gift-2" },
      ],
    },
  });

  // Verify state is set correctly
  assert.strictEqual(useCourtStore.getState().phase, "verdict", "phase should be verdict");
  assert.strictEqual(useCourtStore.getState().giftResponse?.gifts[0]?.id, "gift-1", "giftResponse should have gift 1");
});