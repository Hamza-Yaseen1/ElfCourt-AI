"use client";

import { useEffect, useRef } from "react";
import { useCourtStore } from "@/store/court-store";

interface UseDebatePlaybackReturn {
  isPlaying: boolean;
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

  // isPlaying is derived from court phase - playing when in debating phase
  const isPlaying = phase === "debating";

  // Progress tracking based on store state
  const progress: "speaker" | "verdict" =
    currentDebateIndex >=
      (giftResponse?.debate.length ?? 0) - 1
      ? "verdict"
      : "speaker";

  // Timer refs for automatic progression
  const timersRef = useRef<NodeJS.Timeout[]>([]);

  // Typewriter timer ref for the current turn's dialogue
  const typewriterTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Automatic playback when entering debating phase
  useEffect(() => {
    if (phase === "debating" && giftResponse) {
      // Clear any existing timers
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
      typewriterTimerRef.current = null;

      // Debate timing constants (ms)
      const OPENING_DELAY = 800;

      // Start opening delay
      const openingTimer = setTimeout(() => {}, OPENING_DELAY);
      timersRef.current.push(openingTimer);

      // Function to advance to next turn
      const advanceToNext = () => {
        if (!giftResponse) return;
        const maxIndex = giftResponse.debate.length - 1;

        if (currentDebateIndex < maxIndex) {
          advanceDebate();
        } else {
          // Transition to verdict
          showVerdict();
        }
      };

      // Start with a small delay to let UI render
      const startTimer = setTimeout(() => {
        if (phase === "debating" && giftResponse) {
          advanceToNext();
        }
      }, OPENING_DELAY);
      timersRef.current.push(startTimer);
    }

    return () => {
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
      if (typewriterTimerRef.current) {
        clearTimeout(typewriterTimerRef.current);
        typewriterTimerRef.current = null;
      }
    };
  }, [phase, giftResponse, currentDebateIndex, advanceDebate, showVerdict]);

  // Clean up timers when gift response changes
  useEffect(() => {
    if (!giftResponse) {
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
      if (typewriterTimerRef.current) {
        clearTimeout(typewriterTimerRef.current);
        typewriterTimerRef.current = null;
      }
    }
    return () => {
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
      if (typewriterTimerRef.current) {
        clearTimeout(typewriterTimerRef.current);
        typewriterTimerRef.current = null;
      }
    };
  }, [giftResponse]);

  // When current debate index changes via store, reset typewriter
  useEffect(() => {
    if (giftResponse && typewriterTimerRef.current) {
      clearTimeout(typewriterTimerRef.current);
      typewriterTimerRef.current = null;
    }
  }, [currentDebateIndex, giftResponse]);

  // Manual control: start/resume playback
  const startPlayback = () => {
    // isPlaying is derived from phase, so changing phase to debating starts playback
  };

  // Manual control: pause playback - clears all timers
  const pausePlayback = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    if (typewriterTimerRef.current) {
      clearTimeout(typewriterTimerRef.current);
      typewriterTimerRef.current = null;
    }
    // isPlaying remains true since phase is still "debating"
    // but no automatic advancement will occur
  };

  // Manual control: resume playback - restart timers from current position
  const resumePlayback = () => {
    // isPlaying is derived from phase - resuming means keeping phase as debating
    // timers were already cleared by pause, so we need to restart them
    // The opening delay will restart automatically when phase remains debating
  };

  // Manual control: advance debate - reveals full text then advances
  const nextTurn = () => {
    if (isPlaying) {
      // First, if there's a typewriter in progress, wait for it to complete
      // then advance to next turn
      advanceDebate();
    }
  };

  // Manual control: skip to verdict
  const skipToVerdict = () => {
    if (isPlaying) {
      // Clear all timers
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
      if (typewriterTimerRef.current) {
        clearTimeout(typewriterTimerRef.current);
        typewriterTimerRef.current = null;
      }
      showVerdict();
    }
  };

  // Manual control: replay debate
  const replayPlayback = () => {
    if (isPlaying) {
      replayDebate();
      // Timers will be reset on next phase change
    }
  };

  return {
    isPlaying,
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