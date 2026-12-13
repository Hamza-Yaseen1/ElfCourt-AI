"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { CHARACTER_ASSETS } from "@/lib/constants/assets";
import { CharacterImage } from "@/components/common/character-image";

const LOADING_MESSAGES = [
  "Santa is reading your gift request...",
  "Oliver is checking the budget...",
  "Rosie is finding something meaningful...",
  "Ziggy is preparing something unexpected...",
  "The Gift Court is getting ready...",
] as const;

const ROTATE_MS = 2200;

export function GiftGenerationLoading({ onCancel }: { onCancel: () => void }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((current) => (current + 1) % LOADING_MESSAGES.length);
    }, ROTATE_MS);
    return () => clearInterval(id);
  }, []);

  const message = LOADING_MESSAGES[index];

  return (
    <div className="rounded-[28px] border border-white/60 bg-[rgba(255,251,245,0.8)] p-6 shadow-[0_20px_60px_rgba(50,35,20,0.10)] backdrop-blur-xl sm:p-8">
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <div className="flex items-end justify-center gap-2 sm:gap-4" aria-hidden="true">
          {(["santa", "oliver", "rosie", "ziggy"] as const).map((id, i) => (
            <motion.div
              key={id}
              className={i === 0 ? "w-16 sm:w-20" : "w-12 sm:w-16"}
              initial={false}
              animate={reduce ? undefined : { y: [0, -3, 0] }}
              transition={
                reduce
                  ? undefined
                  : { duration: 2.4, repeat: Infinity, repeatDelay: 0.4, delay: i * 0.25, ease: "easeInOut" }
              }
            >
              <CharacterImage character={CHARACTER_ASSETS[id]} sizes="80px" />
            </motion.div>
          ))}
        </div>

        <div role="status" aria-live="polite" className="mt-6 min-h-14">
          <motion.p
            key={message}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.24, ease: "easeOut" }}
            className="font-accent text-2xl text-[#8f2f2f] sm:text-3xl"
          >
            {message}
          </motion.p>
          <p className="mt-2 text-sm text-[#64746c]">This usually takes a few seconds.</p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#cfdad2] bg-white/70 px-5 text-sm font-semibold text-[#244236] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f5f49]"
        >
          <X className="size-4" aria-hidden="true" />
          Cancel
        </button>
      </div>
    </div>
  );
}
