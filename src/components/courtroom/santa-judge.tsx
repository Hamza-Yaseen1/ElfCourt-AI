import { CharacterImage } from "@/components/common";
import { SANTA_CHARACTER } from "@/lib/constants/characters";
import { cn } from "@/lib/utils";
import type { CourtPhase } from "@/store/court-store";

type SantaVariant = "considering" | "listening" | "delivering";

const variantClasses: Record<SantaVariant, string> = {
  considering: "shadow-[0_0_40px_rgba(212,175,55,0.25)]",
  listening: "shadow-[0_0_60px_rgba(212,175,55,0.4)]",
  delivering: "shadow-[0_0_80px_rgba(212,175,55,0.55)]",
};

function variantForPhase(phase: CourtPhase): SantaVariant {
  if (phase === "verdict") return "delivering";
  if (phase === "debating") return "listening";
  return "considering";
}

interface SantaJudgeProps {
  phase: CourtPhase;
}

export function SantaJudge({ phase }: SantaJudgeProps) {
  const variant = variantForPhase(phase);

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        aria-hidden
        className="w-full max-w-[200px] sm:max-w-[280px] rounded-t-lg bg-gradient-to-b from-[#8a5a12] to-[#5a3a10] py-1.5 shadow-md"
      >
        <div className="mx-auto h-1 w-1/2 rounded-full bg-gold-400/70" />
      </div>
      <div className={cn("relative w-full max-w-[200px] sm:max-w-[280px]", variantClasses[variant])}>
        <CharacterImage
          character={SANTA_CHARACTER.image}
          className="w-full"
          imageClassName="drop-shadow-[0_18px_30px_rgba(0,0,0,0.45)]"
          sizes="240px"
        />
      </div>
      <div className="rounded-md border border-gold-500/40 bg-[#0b3d2e]/80 px-4 py-1 text-center">
        <p className="font-display text-lg text-snow-50">Santa Claus</p>
        <p className="text-xs uppercase tracking-[0.16em] text-gold-400">Chief Gift Judge</p>
      </div>
    </div>
  );
}
