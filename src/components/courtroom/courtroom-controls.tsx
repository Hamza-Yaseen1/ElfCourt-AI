"use client";

import type { CourtPhase } from "@/store/court-store";

const buttonClasses =
  "w-full rounded-lg border border-border-soft bg-surface px-4 py-2 text-sm font-medium text-text hover:bg-surface-raised disabled:pointer-events-none disabled:opacity-50 sm:w-auto";

interface CourtroomControlsProps {
  phase: CourtPhase;
  isPlaying: boolean;
  onNext: () => void;
  onPause: () => void;
  onResume: () => void;
  onSkip: () => void;
  onReplay: () => void;
}

export function CourtroomControls({ phase, isPlaying, onNext, onPause, onResume, onSkip, onReplay }: CourtroomControlsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={onNext} disabled={phase !== "debating"} className={buttonClasses}>
        {isPlaying ? "Pause" : "Next turn"}
      </button>
      <button type="button" onClick={onPause} disabled={!isPlaying || phase !== "debating"} className={buttonClasses}>
        Pause
      </button>
      <button type="button" onClick={onResume} disabled={isPlaying || phase !== "debating"} className={buttonClasses}>
        Resume
      </button>
      <button type="button" onClick={onSkip} disabled={phase !== "debating"} className={buttonClasses}>
        Skip to verdict
      </button>
      <button type="button" onClick={onReplay} className={buttonClasses}>
        Replay debate
      </button>
    </div>
  );
}