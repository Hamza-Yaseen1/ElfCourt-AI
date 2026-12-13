import { SantaJudge } from "./santa-judge";
import { DialoguePanel } from "./dialogue-panel";
import type { CourtPhase } from "@/store/court-store";
import type { DebateTurn, Gift, Verdict } from "@/lib/validations/gift-response";

interface CourtroomStageProps {
  phase: CourtPhase;
  turn: DebateTurn | undefined;
  turnIndex: number;
  turnCount: number;
  verdict: Verdict | undefined;
  winningGift: Gift | undefined;
}

export function CourtroomStage({
  phase,
  turn,
  turnIndex,
  turnCount,
  verdict,
  winningGift,
}: CourtroomStageProps) {
  return (
    <section aria-label="Courtroom stage" className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <div className="flex flex-col items-center gap-2">
        <SantaJudge phase={phase} />
      </div>
      <DialoguePanel
        phase={phase}
        turn={turn}
        turnIndex={turnIndex}
        turnCount={turnCount}
        verdict={verdict}
        winningGift={winningGift}
      />
    </section>
  );
}
