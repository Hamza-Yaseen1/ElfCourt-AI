"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ElfCharacter } from "@/types/app";

interface ElfCardProps {
  character: ElfCharacter;
  quote: string;
}

const accents = {
  oliver: {
    frame: "from-[#2f7a57]/25 to-[#123d2d]/10",
    chip: "bg-[#dcebe3] text-[#1f5b43]",
    name: "text-[#1f5b43]",
    quote: "text-[#5f6f67]",
    border: "border-[#2f7a57]/20",
  },
  rosie: {
    frame: "from-[#d8899b]/25 to-[#7a2438]/10",
    chip: "bg-[#f7e3e7] text-[#8d2f45]",
    name: "text-[#8d2f45]",
    quote: "text-[#7a5d63]",
    border: "border-[#be123c]/18",
  },
  ziggy: {
    frame: "from-[#e7c96a]/28 to-[#8a5a12]/10",
    chip: "bg-[#fbf1d5] text-[#7a5a12]",
    name: "text-[#7a5a12]",
    quote: "text-[#75674a]",
    border: "border-[#d4af37]/22",
  },
} as const;

export function ElfCard({ character, quote }: ElfCardProps) {
  const reduce = useReducedMotion();
  const accent = accents[character.id];

  return (
    <motion.article
      whileHover={reduce ? undefined : { y: -6 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border bg-white/35 p-5 shadow-[0_18px_45px_rgba(61,40,20,0.08)] backdrop-blur-md sm:p-6",
        accent.border,
      )}
    >
      <div className={cn("pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b", accent.frame)} aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-[280px]">
        <div className="absolute inset-x-[12%] bottom-[8%] h-10 rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(50,32,18,0.22)_0%,rgba(50,32,18,0.08)_42%,transparent_72%)] blur-[2px]" aria-hidden="true" />
        <div className="relative aspect-square w-full">
          <Image
            src={character.image.src}
            alt={character.image.alt}
            fill
            className="object-contain drop-shadow-[0_16px_18px_rgba(38,24,14,0.2)] transition duration-300 group-hover:scale-[1.02]"
            sizes="(max-width: 768px) 70vw, 280px"
          />
        </div>
      </div>

      <div className="relative mt-4 flex flex-1 flex-col">
        <p className={cn("inline-flex w-fit rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]", accent.chip)}>
          {character.role}
        </p>
        <h3 className={cn("mt-4 font-display text-3xl font-semibold tracking-tight", accent.name)}>
          {character.name}
        </h3>
        <p className="mt-3 font-accent text-[1.65rem] leading-8 text-[#4a3b2f]">
          &ldquo;{quote}&rdquo;
        </p>
        <p className={cn("mt-4 text-sm leading-7", accent.quote)}>{character.signatureLine}</p>
      </div>
    </motion.article>
  );
}
