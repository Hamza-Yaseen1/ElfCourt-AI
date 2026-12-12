"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { CHARACTER_ASSETS } from "@/lib/constants/assets";

export function HeroCharacters() {
  const reduce = useReducedMotion();
  const float = (delay: number, distance: number) =>
    reduce
      ? {}
      : {
          animate: { y: [0, -distance, 0] },
          transition: { duration: 5.8, delay, repeat: Infinity, ease: "easeInOut" as const },
        };

  return (
    <div className="relative mx-auto w-full max-w-[32rem] md:max-w-[38rem] lg:max-w-none">
      {/* Mobile/tablet composition */}
      <div className="mx-auto w-full max-w-[28rem] md:max-w-[34rem] lg:hidden">
        <div className="mx-auto w-[56%] max-w-[13.5rem] sm:w-[50%]">
          <Image
            src={CHARACTER_ASSETS.santa.src}
            alt={CHARACTER_ASSETS.santa.alt}
            width={CHARACTER_ASSETS.santa.width}
            height={CHARACTER_ASSETS.santa.height}
            priority
            className="h-auto w-full drop-shadow-[0_20px_24px_rgba(18,10,8,0.28)]"
            sizes="(max-width: 640px) 56vw, 34vw"
          />
          <p className="mt-1 text-center font-accent text-[1.2rem] text-[#5a3a24]">Santa</p>
        </div>

        <div className="mt-1 grid grid-cols-3 items-end gap-2 sm:gap-3">
          <div className="min-w-0">
            <Image
              src={CHARACTER_ASSETS.oliver.src}
              alt={CHARACTER_ASSETS.oliver.alt}
              width={CHARACTER_ASSETS.oliver.width}
              height={CHARACTER_ASSETS.oliver.height}
              className="mx-auto h-auto w-full max-w-[8.8rem] drop-shadow-[0_14px_18px_rgba(18,10,8,0.24)]"
              sizes="28vw"
            />
            <p className="mt-1 text-center font-accent text-base text-[#24513d] sm:text-lg">Oliver</p>
          </div>
          <div className="min-w-0">
            <Image
              src={CHARACTER_ASSETS.rosie.src}
              alt={CHARACTER_ASSETS.rosie.alt}
              width={CHARACTER_ASSETS.rosie.width}
              height={CHARACTER_ASSETS.rosie.height}
              className="mx-auto h-auto w-full max-w-[8.8rem] drop-shadow-[0_14px_18px_rgba(18,10,8,0.24)]"
              sizes="28vw"
            />
            <p className="mt-1 text-center font-accent text-base text-[#8a3146] sm:text-lg">Rosie</p>
          </div>
          <div className="min-w-0">
            <Image
              src={CHARACTER_ASSETS.ziggy.src}
              alt={CHARACTER_ASSETS.ziggy.alt}
              width={CHARACTER_ASSETS.ziggy.width}
              height={CHARACTER_ASSETS.ziggy.height}
              className="mx-auto h-auto w-full max-w-[8.8rem] drop-shadow-[0_14px_18px_rgba(18,10,8,0.24)]"
              sizes="28vw"
            />
            <p className="mt-1 text-center font-accent text-base text-[#7a5a12] sm:text-lg">Ziggy</p>
          </div>
        </div>
        <div className="pointer-events-none mx-auto mt-1 h-7 w-[72%] rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(24,12,8,0.28)_0%,rgba(24,12,8,0.10)_42%,transparent_72%)] blur-sm" aria-hidden="true" />
      </div>

      {/* Desktop composition */}
      <div className="relative mx-auto hidden h-[min(58svh,560px)] w-full max-w-[44rem] lg:block xl:h-[min(62svh,620px)]">
        <div className="pointer-events-none absolute bottom-[6%] left-[10%] h-16 w-[70%] rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(24,12,8,0.30)_0%,rgba(24,12,8,0.12)_42%,transparent_74%)] blur-md" aria-hidden="true" />

        <motion.div {...float(0, 3)} className="absolute bottom-[3%] left-1/2 z-20 w-[56%] -translate-x-1/2 xl:w-[54%]">
          <Image
            src={CHARACTER_ASSETS.santa.src}
            alt={CHARACTER_ASSETS.santa.alt}
            width={CHARACTER_ASSETS.santa.width}
            height={CHARACTER_ASSETS.santa.height}
            priority
            className="relative z-10 h-auto w-full drop-shadow-[0_24px_28px_rgba(18,10,8,0.3)]"
            sizes="(max-width: 1280px) 30vw, 28vw"
          />
          <p className="mt-1 text-center font-accent text-[1.35rem] text-[#5a3a24]">Santa</p>
        </motion.div>

        <motion.div {...float(0.5, 4)} className="absolute bottom-[5%] left-[2%] z-10 w-[30%] xl:left-[3%]">
          <div className="absolute -top-9 left-[6%] z-30 hidden max-w-[150px] rounded-2xl border border-white/40 bg-[#f8f2e8]/48 px-3 py-2 shadow-[0_10px_24px_rgba(20,10,6,0.12)] backdrop-blur-md xl:block">
            <p className="font-accent text-[1.05rem] leading-tight text-[#1f4a37]">&ldquo;But is it useful?&rdquo;</p>
            <span className="absolute -bottom-2 left-7 h-4 w-4 rotate-45 border-b border-r border-white/40 bg-[#f8f2e8]/48" aria-hidden="true" />
          </div>
          <Image
            src={CHARACTER_ASSETS.oliver.src}
            alt={CHARACTER_ASSETS.oliver.alt}
            width={CHARACTER_ASSETS.oliver.width}
            height={CHARACTER_ASSETS.oliver.height}
            className="h-auto w-full drop-shadow-[0_18px_20px_rgba(18,10,8,0.24)]"
            sizes="16vw"
          />
          <p className="mt-1 text-center font-accent text-[1.25rem] text-[#24513d]">Oliver</p>
        </motion.div>

        <motion.div {...float(0.9, 3)} className="absolute bottom-[1%] left-1/2 z-30 w-[28%] -translate-x-1/2">
          <div className="absolute -top-10 left-1/2 z-30 hidden w-[152px] -translate-x-1/2 rounded-2xl border border-white/40 bg-[#fff4f6]/48 px-3 py-2 shadow-[0_10px_24px_rgba(20,10,6,0.12)] backdrop-blur-md xl:block">
            <p className="font-accent text-center text-[1.05rem] leading-tight text-[#7a2438]">&ldquo;Make it meaningful!&rdquo;</p>
            <span className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b border-r border-white/40 bg-[#fff4f6]/48" aria-hidden="true" />
          </div>
          <Image
            src={CHARACTER_ASSETS.rosie.src}
            alt={CHARACTER_ASSETS.rosie.alt}
            width={CHARACTER_ASSETS.rosie.width}
            height={CHARACTER_ASSETS.rosie.height}
            className="h-auto w-full drop-shadow-[0_18px_20px_rgba(18,10,8,0.24)]"
            sizes="14vw"
          />
          <p className="mt-1 text-center font-accent text-[1.25rem] text-[#8a3146]">Rosie</p>
        </motion.div>

        <motion.div {...float(1.2, 4)} className="absolute bottom-[5%] right-[2%] z-10 w-[30%] xl:right-[3%]">
          <div className="absolute -top-9 right-[4%] z-30 hidden max-w-[156px] rounded-2xl border border-white/40 bg-[#fff8e7]/50 px-3 py-2 shadow-[0_10px_24px_rgba(20,10,6,0.12)] backdrop-blur-md xl:block">
            <p className="font-accent text-[1.05rem] leading-tight text-[#6b4c12]">&ldquo;What about a llama?&rdquo;</p>
            <span className="absolute -bottom-2 right-7 h-4 w-4 rotate-45 border-b border-r border-white/40 bg-[#fff8e7]/50" aria-hidden="true" />
          </div>
          <Image
            src={CHARACTER_ASSETS.ziggy.src}
            alt={CHARACTER_ASSETS.ziggy.alt}
            width={CHARACTER_ASSETS.ziggy.width}
            height={CHARACTER_ASSETS.ziggy.height}
            className="h-auto w-full drop-shadow-[0_18px_20px_rgba(18,10,8,0.24)]"
            sizes="16vw"
          />
          <p className="mt-1 text-center font-accent text-[1.25rem] text-[#7a5a12]">Ziggy</p>
        </motion.div>
      </div>
    </div>
  );
}
