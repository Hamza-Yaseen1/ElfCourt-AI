import { ELF_CHARACTERS } from "@/lib/constants/characters";
import type { DebateTurn, Gift, Verdict } from "@/lib/validations/gift-response";
import type { ElfId } from "@/lib/validations/gift-response";
import { cn, formatGiftPrice } from "@/lib/utils";
import { TypewriterText } from "./typewriter-text";
import type { CourtPhase } from "@/store/court-store";

const elfAccentClass: Record<ElfId, string> = {
  oliver: "border-[#1f7a4d]",
  rosie: "border-[#be123c]",
  ziggy: "border-[#d4af37]",
};

interface DialoguePanelProps {
  phase: CourtPhase;
  turn: DebateTurn | undefined;
  turnIndex: number;
  turnCount: number;
  verdict: Verdict | undefined;
  winningGift: Gift | undefined;
}

export function DialoguePanel({
  phase,
  turn,
  turnIndex,
  turnCount,
  verdict,
  winningGift,
}: DialoguePanelProps) {
  return (
    <section
      aria-live="polite"
      className="rounded-2xl border border-gold-500/30 bg-[#f6efe2] p-8 shadow-lg"
    >
      {turn ? (
        <ArgumentView
          turn={turn}
          turnIndex={turnIndex}
          turnCount={turnCount}
        />
      ) : phase === "verdict" && verdict && winningGift ? (
        <VerdictView verdict={verdict} winningGift={winningGift} />
      ) : null}
    </section>
  );
}

interface ArgumentViewProps {
  turn: DebateTurn;
  turnIndex: number;
  turnCount: number;
}

function ArgumentView({ turn, turnIndex, turnCount }: ArgumentViewProps) {
  const elf = ELF_CHARACTERS[turn.elf];

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-2xl text-ink-900">
          {elf.name} — {elf.role}
        </h2>
        <p className="text-sm text-ink-900/70">
          Turn {turnIndex + 1} of {turnCount}
        </p>
      </div>
      <blockquote
        className={cn(
          "mt-4 border-l-4 pl-4 font-accent text-2xl leading-snug text-ink-900",
          elfAccentClass[turn.elf],
        )}
      >
        <TypewriterText
          text={turn.argument}
          reducedMotion
          onComplete={() => {}}
        />
      </blockquote>
      <p className="mt-3 text-sm text-ink-900/70">{elf.voice}</p>
    </>
  );
}

interface VerdictViewProps {
  verdict: Verdict;
  winningGift: Gift;
}

function VerdictView({ verdict, winningGift }: VerdictViewProps) {
  return (
    <>
      <h2 className="font-display text-2xl text-ink-900">Santa&rsquo;s Verdict</h2>
      <p className="mt-1 text-sm text-ink-900/70">Winning gift</p>
      <h3 className="font-display text-xl text-ink-900">{winningGift.title}</h3>
      <p className="text-sm text-ink-900/70">Estimated price: {formatGiftPrice(winningGift)}</p>
      <p className="mt-3 text-sm text-ink-900/90">{verdict.reason}</p>
    </>
  );
}