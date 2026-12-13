"use client";

import { useEffect, useRef, useState } from "react";
import { useCourtStore } from "@/store/court-store";
import { useReducedMotion } from "framer-motion";

interface UseDebatePlaybackReturn {
  isPlaying: boolean;
  isPaused: boolean;
  currentIndex: number;
  progress: "speaker" | "verdict";
  startPlayback: () => void;
  pausePlayback: () => void;
  resumePlayback: () => void;
  nextTurn: () => void;
  skipToVerdict: () => void;
  replayPlayback: () => void;
}

export function useDebatePlayback(): UseDebatePlaybackReturn {
  const {
    phase,
    giftResponse,
    currentDebateIndex,
    advanceDebate,
    replayDebate,
    showVerdict,
  } = useCourtStore();

  const reduceMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);

  // isPlaying is derived from court phase - playing when in debating phase
  const isPlaying = phase === "debating";

  // Progress tracking based on store state
  const progress: "speaker" | "verdict" =
    currentDebateIndex >= (giftResponse?.debate.length ?? 0) - 1 ? "verdict" : "speaker";

  // Timer ref for automatic progression
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Track last processed index to prevent duplicate processing
  const lastProcessedIndexRef = useRef<number>(-1);

  // Debate timing constants (ms)
  const TURN_DISPLAY_TIME = reduceMotion ? 2000 : 4500; // Time to read each elf's argument
  const OPENING_DELAY = reduceMotion ? 500 : 1200; // Initial delay before first elf
  const TRANSITION_DELAY = reduceMotion ? 300 : 800; // Delay between elves
  const VERDICT_DELAY = reduceMotion ? 500 : 1500; // Delay before showing verdict

  // Clear all timers helper
  const clearTimers = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // Automatic playback when entering debating phase or index changes
  useEffect(() => {
    if (phase !== "debating" || !giftResponse || isPaused) {
      clearTimers();
      return;
    }

    // Prevent duplicate processing of the same index
    if (currentDebateIndex === lastProcessedIndexRef.current) {
      return;
    }
    
    lastProcessedIndexRef.current = currentDebateIndex;

    // First turn gets opening delay, subsequent turns get transition + display time
    const isFirstTurn = currentDebateIndex === 0;
    const delay = isFirstTurn ? OPENING_DELAY : TRANSITION_DELAY;
    
    // Schedule the next turn after current turn's display time
    clearTimers();
    timerRef.current = setTimeout(() => {
      if (!giftResponse) return;
      
      const maxIndex = giftResponse.debate.length - 1;
      
      if (currentDebateIndex < maxIndex) {
        advanceDebate();
      } else {
        // All elves have spoken, show verdict after delay
        timerRef.current = setTimeout(() => {
          showVerdict();
        }, VERDICT_DELAY);
      }
    }, delay + TURN_DISPLAY_TIME);

    return () => {
      clearTimers();
    };
  }, [phase, currentDebateIndex, giftResponse, isPaused, OPENING_DELAY, TRANSITION_DELAY, TURN_DISPLAY_TIME, VERDICT_DELAY, advanceDebate, showVerdict]);

  // Clean up timers when gift response changes or component unmounts
  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [giftResponse]);

  // Reset last processed index when replay happens
  useEffect(() => {
    if (currentDebateIndex === 0 && phase === "debating") {
      lastProcessedIndexRef.current = -1;
    }
  }, [currentDebateIndex, phase]);

  // Manual control: start/resume playback
  const startPlayback = () => {
    setIsPaused(false);
  };

  // Manual control: pause playback - clears all timers
  const pausePlayback = () => {
    setIsPaused(true);
    clearTimers();
  };

  // Manual control: resume playback - restart timers from current position
  const resumePlayback = () => {
    setIsPaused(false);
    // The useEffect will automatically schedule the next turn
  };

  // Manual control: advance debate immediately
  const nextTurn = () => {
    if (!isPlaying || !giftResponse) return;
    
    clearTimers();
    const maxIndex = giftResponse.debate.length - 1;
    
    if (currentDebateIndex < maxIndex) {
      advanceDebate();
    } else {
      showVerdict();
    }
  };

  // Manual control: skip to verdict
  const skipToVerdict = () => {
    if (!isPlaying) return;
    clearTimers();
    showVerdict();
  };

  // Manual control: replay debate
  const replayPlayback = () => {
    clearTimers();
    setIsPaused(false);
    lastProcessedIndexRef.current = -1;
    replayDebate();
  };

  return {
    isPlaying,
    isPaused,
    currentIndex: currentDebateIndex,
    progress,
    startPlayback,
    pausePlayback,
    resumePlayback,
    nextTurn,
    skipToVerdict,
    replayPlayback,
  };
}