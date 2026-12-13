"use client";

import { useEffect } from "react";
import { useCourtStore } from "@/store/court-store";
import { useDebatePlayback } from "@/hooks/use-debate-playback";
import { useGiftGeneration } from "@/hooks/use-gift-generation";
import { CourtroomBackground } from "./courtroom-background";
import { CourtroomHeader } from "./courtroom-header";
import { CourtroomStage } from "./courtroom-stage";
import { ElfPanel } from "./elf-panel";
import { GiftList } from "./gift-list";
import { CourtroomProgress } from "./courtroom-progress";
import { CourtroomControls } from "./courtroom-controls";
import { CourtroomLoading } from "./courtroom-loading";
import { CourtroomEmpty } from "./courtroom-empty";
import { CourtroomError } from "./courtroom-error";
import { SantaVerdict } from "@/components/verdict";
import { ELF_CHARACTERS, ELF_ORDER } from "@/lib/constants/characters";
import type { Gift } from "@/lib/validations/gift-response";
import type { ElfId } from "@/lib/validations/gift-response";

export function Courtroom() {
  const phase = useCourtStore((s) => s.phase);
  const submittedRequest = useCourtStore((s) => s.submittedRequest);
  const giftResponse = useCourtStore((s) => s.giftResponse);
  const showVerdict = useCourtStore((s) => s.showVerdict);
  const error = useCourtStore((s) => s.error);
  const { generate, retry } = useGiftGeneration();

  const { isPlaying, isPaused, currentIndex, pausePlayback, resumePlayback, nextTurn, skipToVerdict, replayPlayback } = useDebatePlayback();

  const rawTurn = useCourtStore((s) => s.giftResponse?.debate[s.currentDebateIndex]);
  const turn = phase === "verdict" ? undefined : rawTurn;

  useEffect(() => {
    if (phase !== "ready" || !submittedRequest || giftResponse) return;
    const timer = window.setTimeout(() => {
      void generate(submittedRequest);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [generate, giftResponse, phase, submittedRequest]);

  // Automatic playback when entering debating phase
  useEffect(() => {
    if (phase === "debating" && giftResponse && !isPlaying) {
      // isPlaying is derived from phase, so entering debating phase starts playback
    }
  }, [phase, giftResponse, isPlaying]);

  if (phase === "loading" || (phase === "ready" && submittedRequest && !giftResponse)) {
    return <CourtroomLoading recipientName={submittedRequest?.recipientName} />;
  }

  if (phase === "error") {
    return <CourtroomError message={error} onRetry={() => { void retry(); }} />;
  }

  if (!submittedRequest || !giftResponse) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-evergreen-950 text-text">
        <CourtroomBackground />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
          <CourtroomEmpty
            message={
              submittedRequest
                ? "The court has been opened, but no verdict is ready yet."
                : "No gift court has been opened yet."
            }
          />
        </div>
      </div>
    );
  }

  const verdict = giftResponse.verdict;
  const winningGift = giftResponse.gifts.find((gift) => gift.id === verdict.giftId);

  const supportedGiftByElf: Partial<Record<ElfId, Gift>> = {};
  for (const turnEntry of giftResponse.debate) {
    const gift = giftResponse.gifts.find((g) => g.id === turnEntry.favoredGiftId);
    if (gift) {
      supportedGiftByElf[turnEntry.elf] = gift;
    }
  }

  const activeElf = turn?.elf;

  // When phase is verdict, render SantaVerdict and skip courtroom stage
  if (phase === "verdict") {
    return (
      <SantaVerdict
        recipientName={submittedRequest.recipientName}
        response={giftResponse}
      onReplay={() => {
        // Reset debate index and phase to debating
        // This will trigger a re-render showing the courtroom stage
        useCourtStore.setState({
          phase: "debating",
          currentDebateIndex: 0,
        });
      }}
        onStartNewSearch={() => {
          // Reset and navigate to gift finder
          // This is a simplified handler - actual navigation depends on routing
          showVerdict(); // This won't work as intended, need to think about this
        }}
        onEditDetails={() => {
          // Navigate back to form with pre-filled data
          // Simplified - actual implementation depends on routing
        }}
      />
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-evergreen-950 text-text">
      <CourtroomBackground />
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6">
        <CourtroomHeader submittedRequest={submittedRequest} phase={phase} />
        <CourtroomStage
          phase={phase}
          turn={turn}
          turnIndex={currentIndex}
          turnCount={giftResponse.debate.length}
          verdict={verdict}
          winningGift={winningGift}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {ELF_ORDER.map((id) => (
            <ElfPanel
              key={id}
              character={ELF_CHARACTERS[id]}
              isActive={activeElf === id}
              supportedGift={supportedGiftByElf[id]}
              isWinner={winningGift?.id === supportedGiftByElf[id]?.id}
            />
          ))}
        </div>
        <CourtroomControls
          phase={phase}
          isPlaying={isPlaying}
          isPaused={isPaused}
          onNext={nextTurn}
          onPause={pausePlayback}
          onResume={resumePlayback}
          onSkip={skipToVerdict}
          onReplay={replayPlayback}
        />
        <GiftList gifts={giftResponse.gifts} debate={giftResponse.debate} />
        <CourtroomProgress
          phase={phase}
          currentDebateIndex={currentIndex}
          debate={giftResponse.debate}
        />
      </div>
    </div>
  );
}