import type { CourtPhase } from "@/store/court-store";
import type { DebateTurn } from "@/lib/validations/gift-response";
import { ELF_CHARACTERS } from "@/lib/constants/characters";

interface CourtroomProgressProps {
  phase: CourtPhase;
  currentDebateIndex: number;
  debate: DebateTurn[];
}

type StepState = "done" | "active" | "todo";

export function CourtroomProgress({ phase, currentDebateIndex, debate }: CourtroomProgressProps) {
  const steps: { label: string; state: StepState }[] = [
    { label: "Court opened", state: "done" },
  ];

  debate.forEach((turn, i) => {
    let state: StepState = "todo";
    if (phase === "verdict" || currentDebateIndex > i) {
      state = "done";
    } else if (currentDebateIndex === i) {
      state = "active";
    }
    steps.push({ label: `${ELF_CHARACTERS[turn.elf].name}'s argument`, state });
  });

  steps.push({
    label: "Santa's verdict",
    state: phase === "verdict" ? "done" : "todo",
  });

  return (
    <nav aria-label="Courtroom progress">
      <ol className="flex flex-wrap gap-2">
        {steps.map((step, i) => (
          <li
            key={i}
            className={
              step.state === "done"
                ? "rounded-full bg-surface px-3 py-1 text-xs font-medium text-text-muted"
                : step.state === "active"
                  ? "rounded-full bg-gold-500/20 px-3 py-1 text-xs font-semibold text-gold-400"
                  : "rounded-full border border-border-soft px-3 py-1 text-xs text-text-muted"
            }
          >
            {step.label}
          </li>
        ))}
      </ol>
    </nav>
  );
}
