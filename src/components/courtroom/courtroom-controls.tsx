"use client";

import { Play, Pause, SkipForward, RotateCcw, ChevronRight } from "lucide-react";
import type { CourtPhase } from "@/store/court-store";
import { motion } from "framer-motion";

const buttonClasses =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-md transition-all hover:bg-white/20 hover:scale-105 disabled:pointer-events-none disabled:opacity-40 disabled:scale-100";

interface CourtroomControlsProps {
  phase: CourtPhase;
  isPlaying: boolean;
  isPaused: boolean;
  onNext: () => void;
  onPause: () => void;
  onResume: () => void;
  onSkip: () => void;
  onReplay: () => void;
}

export function CourtroomControls({ 
  phase, 
  isPlaying, 
  isPaused,
  onNext, 
  onPause, 
  onResume, 
  onSkip, 
  onReplay 
}: CourtroomControlsProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="flex flex-wrap items-center justify-center gap-3"
    >
      {/* Play/Pause Toggle */}
      {isPlaying && !isPaused && (
        <motion.button
          key="pause"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          type="button"
          onClick={onPause}
          disabled={phase !== "debating"}
          className={buttonClasses}
        >
          <Pause className="size-4" aria-hidden="true" />
          Pause
        </motion.button>
      )}
      
      {isPlaying && isPaused && (
        <motion.button
          key="resume"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          type="button"
          onClick={onResume}
          disabled={phase !== "debating"}
          className={buttonClasses}
        >
          <Play className="size-4" aria-hidden="true" />
          Resume
        </motion.button>
      )}

      {/* Next Turn */}
      <button
        type="button"
        onClick={onNext}
        disabled={phase !== "debating"}
        className={buttonClasses}
      >
        <ChevronRight className="size-4" aria-hidden="true" />
        Next Turn
      </button>

      {/* Skip to Verdict */}
      <button
        type="button"
        onClick={onSkip}
        disabled={phase !== "debating"}
        className={buttonClasses}
      >
        <SkipForward className="size-4" aria-hidden="true" />
        Skip to Verdict
      </button>

      {/* Replay */}
      <button
        type="button"
        onClick={onReplay}
        className={buttonClasses}
      >
        <RotateCcw className="size-4" aria-hidden="true" />
        Replay
      </button>
    </motion.div>
  );
}