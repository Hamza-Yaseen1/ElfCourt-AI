"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { GiftResponse } from "@/lib/validations/gift-response";
import { ElfScoreBreakdown } from "./elf-score-breakdown";
import { RunnerUpCard } from "./runner-up-card";
import { SantaReasoning } from "./santa-reasoning";
import { VerdictActions } from "./verdict-actions";
import { VerdictCelebration } from "./verdict-celebration";
import { VerdictEmpty } from "./verdict-empty";
import { VerdictHeader } from "./verdict-header";
import { WinningGiftCard } from "./winning-gift-card";
import { resolveRunnerUp, resolveWinner } from "./verdict-share";
import { SaveToWishlist } from "./save-to-wishlist";
import { ConfettiCelebration } from "@/components/common/confetti-celebration";
import { useSoundEffects } from "@/hooks/use-sound-effects";

export interface SantaVerdictProps {
  /** The submitted recipient name (from the validated gift request). */
  recipientName: string;
  /** The validated API response. */
  response: GiftResponse;
  /** Replay the debate locally - must not trigger another API request. */
  onReplay?: () => void;
  /** Start a brand new search. */
  onStartNewSearch?: () => void;
  /** Go back to the Gift Finder form. */
  onEditDetails?: () => void;
}

export function SantaVerdict({
  recipientName,
  response,
  onReplay,
  onStartNewSearch,
  onEditDetails,
}: SantaVerdictProps) {
  const reduce = useReducedMotion();
  const winner = resolveWinner(response);
  const runnerUp = resolveRunnerUp(response);
  const [showConfetti, setShowConfetti] = useState(false);
  const { playSound } = useSoundEffects();

  // Trigger confetti and sound on mount
  useState(() => {
    setTimeout(() => {
      setShowConfetti(true);
      playSound("success");
    }, 500);
  });

  return (
    <>
      <ConfettiCelebration trigger={showConfetti} />
      
      <section
        aria-labelledby="santa-verdict-title"
        className="relative overflow-hidden rounded-[32px] border border-gold-500/30 bg-[#06281c] px-4 py-10 text-snow-50 sm:px-8 sm:py-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.18),transparent_60%)]"
        />
        <VerdictCelebration />

        <div className="relative mx-auto flex max-w-3xl flex-col gap-6">
          <VerdictHeader recipientName={recipientName} />

          {winner ? (
            <>
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 10, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              >
                <WinningGiftCard gift={winner} />
              </motion.div>
              
              {/* Save to Wishlist Button */}
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.2 }}
                className="flex justify-center"
              >
                <SaveToWishlist recipientName={recipientName} response={response} />
              </motion.div>
              
              <SantaReasoning reason={response.verdict.reason} />
              <ElfScoreBreakdown scores={winner.elfScores} />
              {runnerUp ? <RunnerUpCard gift={runnerUp} /> : null}
            </>
          ) : (
            <VerdictEmpty />
          )}

          <VerdictActions
            recipientName={recipientName}
            response={response}
            onReplay={onReplay}
            onStartNewSearch={onStartNewSearch}
            onEditDetails={onEditDetails}
          />
        </div>
      </section>
    </>
  );
}
