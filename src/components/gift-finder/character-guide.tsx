"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { CHARACTER_ASSETS } from "@/lib/constants/assets";

type GuideId = "santa" | "rosie" | "oliver" | "ziggy";

const GUIDES: Record<GuideId, { name: string; line: string; image: (typeof CHARACTER_ASSETS)[GuideId]; tint: string; nameColor: string }> = {
  santa: { name: "Santa", line: "\"Let's meet the lucky recipient!\"", image: CHARACTER_ASSETS.santa, tint: "bg-[#fff6ea]/70 border-[#eadfca]", nameColor: "text-[#7a3a1d]" },
  rosie: { name: "Rosie", line: "\"Tell me what makes them smile.\"", image: CHARACTER_ASSETS.rosie, tint: "bg-[#fff4f6]/72 border-[#f0d8de]", nameColor: "text-[#8a3146]" },
  oliver: { name: "Oliver", line: "\"Let's make every penny count.\"", image: CHARACTER_ASSETS.oliver, tint: "bg-[#f2f8f4]/72 border-[#d7e7de]", nameColor: "text-[#24513d]" },
  ziggy: { name: "Ziggy", line: "\"Any weird little details? I love those!\"", image: CHARACTER_ASSETS.ziggy, tint: "bg-[#fff9ea]/75 border-[#efe2bf]", nameColor: "text-[#7a5a12]" },
};

export function CharacterGuide({ step }: { step: number }) {
  const reduce = useReducedMotion();
  const id: GuideId = (["santa", "rosie", "oliver", "ziggy"] as const)[step] ?? "santa";
  const guide = GUIDES[id];
  return (
    <div className="flex flex-row items-center gap-4 lg:flex-col lg:items-center lg:text-center">
      <motion.div
        key={id}
        initial={reduce ? false : { opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="relative shrink-0"
      >
        <div className="absolute inset-x-[10%] bottom-[8%] h-5 rounded-[100%] bg-[rgba(24,12,8,0.16)] blur-sm" aria-hidden="true" />
        <Image
          src={guide.image.src}
          alt={guide.image.alt}
          width={guide.image.width}
          height={guide.image.height}
          priority={id === "santa"}
          className="relative h-auto w-[96px] drop-shadow-[0_14px_18px_rgba(20,10,8,0.18)] sm:w-[120px] lg:w-[min(100%,280px)]"
          sizes="(max-width: 640px) 96px, (max-width: 1024px) 120px, 280px"
        />
      </motion.div>
      <motion.div
        key={`${id}-line`}
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut", delay: 0.05 }}
        className={cnBubble(guide.tint)}
      >
        <p className={`text-xs font-semibold tracking-[0.18em] uppercase ${guide.nameColor}`}>{guide.name}</p>
        <p className="mt-1 font-accent text-[1.35rem] leading-tight text-[#3e2a1f] sm:text-[1.55rem]">{guide.line}</p>
      </motion.div>
    </div>
  );
}

function cnBubble(tint: string) {
  return `relative max-w-[18rem] rounded-2xl border px-4 py-3 shadow-[0_10px_24px_rgba(30,20,10,0.08)] backdrop-blur-md lg:max-w-none ${tint}`;
}
