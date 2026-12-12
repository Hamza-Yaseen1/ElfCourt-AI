"use client";

import { cn } from "@/lib/utils";

const STEPS = [
  { id: 1, label: "Recipient" },
  { id: 2, label: "Interests" },
  { id: 3, label: "Budget" },
  { id: 4, label: "Preferences" },
] as const;

export function FormProgress({ current }: { current: number }) {
  const percent = ((current + 1) / STEPS.length) * 100;
  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-[#244236]">
          Step <span className="font-semibold text-[#173b2d]">{current + 1}</span> of {STEPS.length}
        </p>
        <p className="text-xs font-medium tracking-wide text-[#5f6f66] uppercase" aria-live="polite">
          {STEPS[current]?.label}
        </p>
      </div>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#dfe8df]" aria-hidden="true">
        <div
          className="h-full rounded-full bg-[linear-gradient(90deg,#2f7a57,#d4af37)] transition-[width] duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
      <ol className="mt-4 grid grid-cols-4 gap-2" aria-label="Form progress">
        {STEPS.map((step, index) => {
          const done = index < current;
          const active = index === current;
          return (
            <li key={step.id} className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                    done && "border-[#2f7a57] bg-[#2f7a57] text-white",
                    active && "border-[#8f2f2f] bg-[#8f2f2f] text-white",
                    !done && !active && "border-[#c9d6cd] bg-white/70 text-[#607166]",
                  )}
                  aria-hidden="true"
                >
                  {done ? "✓" : step.id}
                </span>
                <span className={cn("truncate text-[11px] font-medium sm:text-xs", active ? "text-[#173b2d]" : "text-[#64756c]")}>
                  {step.label}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      <span className="sr-only">Step {current + 1} of {STEPS.length}: {STEPS[current]?.label}</span>
    </div>
  );
}
