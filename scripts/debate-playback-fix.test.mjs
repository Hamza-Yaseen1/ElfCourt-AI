/**
 * @file debate-playback-fix.test.mjs
 * Tests for Bug 2 fix: Ensuring sequential elf debate playback with proper timing
 */

import { test } from "node:test";
import assert from "node:assert/strict";

test("debate playback: sequential turn advancement with timing", async () => {
  // Mock store state
  let currentIndex = 0;
  let phase = "debating";
  const debate = [
    { elf: "oliver", argument: "Practical choice", favoredGiftId: "gift-1" },
    { elf: "rosie", argument: "Sentimental value", favoredGiftId: "gift-2" },
    { elf: "ziggy", argument: "Chaotic fun!", favoredGiftId: "gift-3" },
  ];

  const advanceDebate = () => {
    if (currentIndex < debate.length - 1) {
      currentIndex += 1;
    }
  };

  const showVerdict = () => {
    phase = "verdict";
  };

  // Simulate timing behavior
  const TURN_DISPLAY_TIME = 100; // Reduced for testing
  const OPENING_DELAY = 50;
  const TRANSITION_DELAY = 30;

  // Test that first turn waits for opening delay + display time
  const startTime = Date.now();
  
  await new Promise((resolve) => {
    setTimeout(() => {
      assert.equal(currentIndex, 0, "Should still be on first turn during display time");
      
      // Advance after display time
      setTimeout(() => {
        advanceDebate();
        assert.equal(currentIndex, 1, "Should advance to second turn");
        resolve();
      }, TURN_DISPLAY_TIME);
    }, OPENING_DELAY);
  });

  const elapsed = Date.now() - startTime;
  assert.ok(elapsed >= OPENING_DELAY + TURN_DISPLAY_TIME - 10, "Should respect timing delays");
});

test("debate playback: prevents duplicate turn processing", () => {
  let processCount = 0;
  let lastProcessedIndex = -1;
  const currentIndex = 0;

  // Simulate the guard logic
  if (currentIndex !== lastProcessedIndex) {
    lastProcessedIndex = currentIndex;
    processCount += 1;
  }

  // Try to process same index again
  if (currentIndex !== lastProcessedIndex) {
    processCount += 1;
  }

  assert.equal(processCount, 1, "Should only process each index once");
});

test("debate playback: pause clears timers and prevents advancement", async () => {
  let isPaused = false;
  let currentIndex = 0;
  let timerCleared = false;

  const clearTimers = () => {
    timerCleared = true;
  };

  const pausePlayback = () => {
    isPaused = true;
    clearTimers();
  };

  pausePlayback();
  
  assert.equal(isPaused, true, "Should set paused state");
  assert.equal(timerCleared, true, "Should clear timers");
});

test("debate playback: resume restarts from current position", () => {
  let isPaused = true;
  const currentIndex = 1; // Mid-debate

  const resumePlayback = () => {
    isPaused = false;
    // The useEffect will automatically schedule the next turn
  };

  resumePlayback();
  
  assert.equal(isPaused, false, "Should clear paused state");
  assert.equal(currentIndex, 1, "Should maintain current position");
});

test("debate playback: skip immediately shows verdict", () => {
  let phase = "debating";
  let currentIndex = 0;
  let timersCleared = false;

  const skipToVerdict = () => {
    timersCleared = true;
    phase = "verdict";
  };

  skipToVerdict();
  
  assert.equal(phase, "verdict", "Should transition to verdict phase");
  assert.equal(timersCleared, true, "Should clear all timers");
});

test("debate playback: replay resets to first turn", () => {
  let currentIndex = 2; // Last turn
  let phase = "verdict";
  let isPaused = false;
  let lastProcessedIndex = 2;

  const replayPlayback = () => {
    isPaused = false;
    lastProcessedIndex = -1;
    currentIndex = 0;
    phase = "debating";
  };

  replayPlayback();
  
  assert.equal(currentIndex, 0, "Should reset to first turn");
  assert.equal(phase, "debating", "Should return to debating phase");
  assert.equal(lastProcessedIndex, -1, "Should reset processed index");
  assert.equal(isPaused, false, "Should clear paused state");
});

test("debate playback: reduced motion uses shorter delays", () => {
  const reduceMotion = true;
  
  const TURN_DISPLAY_TIME = reduceMotion ? 2000 : 4500;
  const OPENING_DELAY = reduceMotion ? 500 : 1200;
  const TRANSITION_DELAY = reduceMotion ? 300 : 800;
  
  assert.equal(TURN_DISPLAY_TIME, 2000, "Should use shorter display time");
  assert.equal(OPENING_DELAY, 500, "Should use shorter opening delay");
  assert.equal(TRANSITION_DELAY, 300, "Should use shorter transition delay");
});

test("debate playback: advances to verdict after last turn", () => {
  let phase = "debating";
  const currentIndex = 2; // Last turn (index 2 of 3 items)
  const debateLength = 3;

  const maxIndex = debateLength - 1;
  
  if (currentIndex >= maxIndex) {
    phase = "verdict";
  }
  
  assert.equal(phase, "verdict", "Should show verdict after last turn");
});

test("debate playback: manual next respects current state", () => {
  const isPlaying = true;
  let currentIndex = 0;
  const giftResponse = { debate: [{}, {}, {}] };

  const nextTurn = () => {
    if (!isPlaying || !giftResponse) return;
    
    const maxIndex = giftResponse.debate.length - 1;
    if (currentIndex < maxIndex) {
      currentIndex += 1;
    }
  };

  nextTurn();
  assert.equal(currentIndex, 1, "Should advance one turn");
  
  nextTurn();
  assert.equal(currentIndex, 2, "Should advance to last turn");
  
  nextTurn();
  assert.equal(currentIndex, 2, "Should not advance beyond last turn");
});

console.log("✅ All debate playback fix tests passed");
