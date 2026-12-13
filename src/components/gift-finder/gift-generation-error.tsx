"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, PencilLine, RotateCcw, Undo2 } from "lucide-react";
import type { GiftGenerationErrorInfo } from "@/hooks/use-gift-generation";

interface GiftGenerationErrorProps {
  error: GiftGenerationErrorInfo;
  onRetry: () => void;
  onEditDetails: () => void;
  onReturnToFinder: () => void;
}

export function GiftGenerationError({
  error,
  onRetry,
  onEditDetails,
  onReturnToFinder,
}: GiftGenerationErrorProps) {
  const [remaining, setRemaining] = useState(() => Math.ceil(error.retryAfterSeconds ?? 0));

  useEffect(() => {
    if (remaining <= 0) return;
    const id = setInterval(() => {
      setRemaining((current) => Math.max(0, current - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [remaining]);

  const retryBlocked = remaining > 0;

  return (
    <div className="rounded-[28px] border border-white/60 bg-[rgba(255,251,245,0.8)] p-6 shadow-[0_20px_60px_rgba(50,35,20,0.10)] backdrop-blur-xl sm:p-8">
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#fbecea] text-[#a4423c]">
          <AlertTriangle className="size-7" aria-hidden="true" />
        </div>
        <p className="mt-5 font-accent text-2xl text-[#8f2f2f]">A small hiccup in court</p>
        <h2 className="mt-2 font-display text-2xl font-semibold text-[#163b2d] sm:text-3xl">
          The elves couldn&apos;t finish that one
        </h2>
        <p role="alert" className="mt-3 text-base leading-7 text-[#5d6d65]">
          {error.message}
        </p>
        {retryBlocked ? (
          <p className="mt-2 text-sm text-[#8a5a2a]" aria-live="polite">
            The elves are busy. You can try again in {remaining}s.
          </p>
        ) : null}
        {error.details && error.details.length > 0 ? (
          <ul className="mx-auto mt-4 max-w-md space-y-1 text-left text-sm text-[#8a5a2a]">
            {error.details.map((detail) => (
              <li key={`${detail.path}:${detail.message}`}>
                <span className="font-semibold">{detail.path}</span>: {detail.message}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onRetry}
            disabled={retryBlocked}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-holly-700 px-6 py-3 text-sm font-semibold text-white hover:bg-holly-600 disabled:cursor-not-allowed disabled:bg-holly-700 disabled:hover:bg-holly-700 sm:w-auto"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            {retryBlocked ? `Try again in ${remaining}s` : "Try again"}
          </button>
          <button
            type="button"
            onClick={onEditDetails}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#cfdad2] bg-white/70 px-6 py-3 text-sm font-semibold text-[#244236] hover:bg-white sm:w-auto"
          >
            <PencilLine className="size-4" aria-hidden="true" />
            Edit details
          </button>
          <button
            type="button"
            onClick={onReturnToFinder}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-[#2f5f49] hover:bg-[#edf4f0] sm:w-auto"
          >
            <Undo2 className="size-4" aria-hidden="true" />
            Return to Gift Finder
          </button>
        </div>
      </div>
    </div>
  );
}
