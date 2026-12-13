"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, type Transition } from "framer-motion";
import { ArrowDown, Sparkles } from "lucide-react";
import { Container } from "@/components/common";
import { BACKGROUND_ASSETS } from "@/lib/constants/assets";
import { HeroCharacters } from "@/components/home/hero-characters";
import { Snowfall } from "@/components/home/snowfall";

const easeOut: Transition["ease"] = [0.16, 1, 0.3, 1];

export function HeroSection() {
  const reduce = useReducedMotion();

  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, ease: easeOut, delay },
        };

  return (
    <section
      className="relative overflow-hidden border-b border-[#d8cfbf] bg-[#f6efe2]"
      aria-label="ElfCourt introduction"
    >
      <div className="absolute inset-0 z-0">
        <Image
          src={BACKGROUND_ASSETS.winterCourt.src}
          alt={BACKGROUND_ASSETS.winterCourt.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_42%]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(251,246,236,0.88)_0%,rgba(251,246,236,0.72)_28%,rgba(251,246,236,0.34)_52%,rgba(251,246,236,0.10)_72%,rgba(10,32,24,0.12)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,250,242,0.20)_0%,rgba(255,250,242,0.00)_30%,rgba(20,40,30,0.03)_62%,rgba(10,32,24,0.28)_100%)]" />
      </div>

      <Snowfall />

      <Container className="relative z-10 flex min-h-[calc(100svh-4.5rem)] items-center pb-8 pt-6 sm:min-h-[calc(100svh-5rem)] sm:pb-10 sm:pt-8 lg:pb-10 lg:pt-8">
        <div className="grid w-full items-center gap-6 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-4 xl:gap-8">
          <div className="mx-auto flex w-full max-w-[40rem] flex-col items-center text-center lg:mx-0 lg:max-w-[38rem] lg:items-start lg:text-left">
            <motion.p
              {...enter(0)}
              className="inline-flex items-center gap-2 font-accent text-[clamp(1.3rem,4.2vw,1.85rem)] text-[#7a4a2a]"
            >
              <Sparkles className="size-5 shrink-0 text-[#b8871b]" aria-hidden="true" />
              <span>Welcome to the North Pole Gift Court</span>
            </motion.p>

            <motion.h1
              {...enter(0.08)}
              className="mt-4 max-w-[12ch] font-display text-[clamp(2.25rem,8.8vw,4.1rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#163b2d] lg:max-w-none lg:text-[clamp(3rem,4.5vw,5rem)]"
            >
              <span className="block">Three elves argue.</span>
              <span className="block text-[#8f2f2f]">Santa decides.</span>
            </motion.h1>

            <motion.p
              {...enter(0.16)}
              className="mt-4 max-w-[33rem] text-[0.98rem] leading-7 text-[#3f4a42] sm:text-[1.05rem] sm:leading-8"
            >
              Tell us who you&apos;re shopping for. Our three opinionated AI elves will debate the perfect gift, and Santa will deliver the final verdict.
            </motion.p>

            <motion.div {...enter(0.24)} className="mt-6 flex w-full max-w-[24rem] flex-col gap-3 sm:max-w-none sm:flex-row sm:items-center sm:justify-center lg:justify-start">
              <Link
                href="/gift-finder"
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-holly-600 px-7 py-3.5 text-base font-semibold text-white shadow-[0_14px_34px_rgba(127,29,29,0.28)] transition duration-200 hover:-translate-y-0.5 hover:bg-holly-500 sm:w-auto"
              >
                Find the Perfect Gift
              </Link>
              <Link
                href="/#meet-the-elves"
                style={{ color: '#0b3d2e', backgroundColor: 'rgba(255, 255, 255, 0.9)' }}
                className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#0b3d2e] px-7 py-3.5 text-base font-semibold backdrop-blur-md transition duration-200 hover:bg-white hover:border-[#0b3d2e]/50 sm:w-auto"
              >
                Meet the Elves
                <ArrowDown className="size-4 transition-transform duration-200 group-hover:translate-y-0.5" aria-hidden="true" />
              </Link>
            </motion.div>

            <motion.div
              {...enter(0.32)}
              className="mt-6 hidden flex-wrap gap-x-5 gap-y-2 text-sm text-[#516157] md:flex lg:justify-start"
            >
              <span className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-[#2f7a57]" aria-hidden="true" />
                Oliver values usefulness
              </span>
              <span className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-[#c45f78]" aria-hidden="true" />
                Rosie values meaning
              </span>
              <span className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-[#c79a2a]" aria-hidden="true" />
                Ziggy values chaos
              </span>
            </motion.div>
          </div>

          <HeroCharacters />
        </div>
      </Container>
    </section>
  );
}
