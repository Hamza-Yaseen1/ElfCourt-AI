"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CharacterImage } from "@/components/common/character-image";
import { ELF_CHARACTERS } from "@/lib/constants/characters";
import type { ElfScores } from "@/lib/validations/gift-response";
import { clampScore } from "./verdict-share";

const ELF_ROWS = [
  { id: "oliver", trait: "Practicality", bar: "bg-[#1F7A4D]" },
  { id: "rosie", trait: "Sentimental value", bar: "bg-[#BE123C]" },
  { id: "ziggy", trait: "Creativity", bar: "bg-[#D4AF37]" },
] as const;

const WIDTH_CLASSES = [
  "w-0",
  "w-[10%]",
  "w-[20%]",
  "w-[30%]",
  "w-[40%]",
  "w-[50%]",
  "w-[60%]",
  "w-[70%]",
  "w-[80%]",
  "w-[90%]",
  "w-full",
] as const;

export function ElfScoreBreakdown({ scores }: { scores: ElfScores }) {
  const reduce = useReducedMotion();

  return (
    <section
      aria-labelledby="elf-scores-heading"
      className="rounded-[24px] border border-gold-500/30 bg-[#fbf6ea]/95 p-5 text-ink-900 sm:p-6"
    >
      <h3 id="elf-scores-heading" className="font-display text-xl font-semibold text-[#163b2d] sm:text-2xl">
        How the elves rated it
      </h3>
      <p className="mt-1 text-sm text-[#6d7d74]">
        Each elf&apos;s own score for the winning gift, from 0 to 10.
      </p>

      <ul className="mt-5 space-y-5">
        {ELF_ROWS.map((row, index) => {
          const score = clampScore(scores[row.id]);
          const name = ELF_CHARACTERS[row.id].name;
          const barClasses = `h-full origin-left rounded-full ${row.bar} ${WIDTH_CLASSES[score]}`;
          return (
            <li key={row.id} className="flex items-center gap-3 sm:gap-4">
              <div className="w-11 shrink-0 sm:w-12">
                <CharacterImage character={ELF_CHARACTERS[row.id].image} sizes="48px" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-[#22362d] sm:text-base">
                    {name} <span className="font-normal text-[#6d7d74]">- {row.trait}</span>
                  </p>
                  <span className="shrink-0 rounded-full bg-[#f0e6cc] px-2.5 py-0.5 font-mono text-sm font-semibold text-[#4a3a10]">
                    {score}/10
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`${name}'s rating for ${row.trait}`}
                  aria-valuemin={0}
                  aria-valuemax={10}
                  aria-valuenow={score}
                  className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#e6ddc8]"
                >
                  {reduce ? (
                    <div className={barClasses} />
                  ) : (
                    <motion.div
                      className={barClasses}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.6, delay: 0.1 + index * 0.1, ease: "easeOut" }}
                    />
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
