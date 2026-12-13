import { ELF_CHARACTERS } from "@/lib/constants/characters";
import type { DebateTurn, Gift, Verdict } from "@/lib/validations/gift-response";
import type { ElfId } from "@/lib/validations/gift-response";
import { cn, formatGiftPrice } from "@/lib/utils";
import { TypewriterText } from "./typewriter-text";
import type { CourtPhase } from "@/store/court-store";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";

const elfAccentClass: Record<ElfId, string> = {
  oliver: "border-l-[#1f7a4d]",
  rosie: "border-l-[#be123c]",
  ziggy: "border-l-[#d4af37]",
};

const elfGlowClass: Record<ElfId, string> = {
  oliver: "shadow-[0_0_30px_rgba(31,122,77,0.3)]",
  rosie: "shadow-[0_0_30px_rgba(190,18,60,0.3)]",
  ziggy: "shadow-[0_0_30px_rgba(212,175,55,0.3)]",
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
    <motion.section
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      aria-live="polite"
      className="relative overflow-hidden rounded-3xl border border-white/30 bg-gradient-to-br from-white/20 to-white/5 p-8 shadow-2xl backdrop-blur-xl"
    >
      {/* Glassmorphism glow effect */}
      <div className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br from-white/10 via-transparent to-transparent" />
      
      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {turn ? (
            <ArgumentView
              key={`turn-${turnIndex}`}
              turn={turn}
              turnIndex={turnIndex}
              turnCount={turnCount}
            />
          ) : phase === "verdict" && verdict && winningGift ? (
            <VerdictView key="verdict" verdict={verdict} winningGift={winningGift} />
          ) : null}
        </AnimatePresence>
      </div>
    </motion.section>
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
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-3"
        >
          <div className={cn(
            "flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-white/40 to-white/10 backdrop-blur-sm",
            elfGlowClass[turn.elf]
          )}>
            <Sparkles className="size-5 text-white" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl text-white drop-shadow-lg">
            {elf.name} — {elf.role}
          </h2>
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-sm text-white/80"
        >
          Turn {turnIndex + 1} of {turnCount}
        </motion.p>
      </div>
      
      <motion.blockquote
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className={cn(
          "mt-6 border-l-4 pl-6 font-accent text-2xl leading-relaxed text-white drop-shadow-md",
          elfAccentClass[turn.elf]
        )}
      >
        <TypewriterText
          text={turn.argument}
          reducedMotion
          onComplete={() => {}}
        />
      </motion.blockquote>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-4 text-sm italic text-white/70"
      >
        {elf.voice}
      </motion.p>
    </motion.div>
  );
}

interface VerdictViewProps {
  verdict: Verdict;
  winningGift: Gift;
}

function VerdictView({ verdict, winningGift }: VerdictViewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.5 }}
      className="text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        className="mx-auto flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-gold-400 to-gold-600 shadow-2xl shadow-gold-500/50"
      >
        <Sparkles className="size-10 text-white" aria-hidden="true" />
      </motion.div>
      
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-6 font-display text-3xl text-white drop-shadow-lg"
      >
        Santa&rsquo;s Verdict
      </motion.h2>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-2 text-sm text-white/70"
      >
        🎁 Winning gift
      </motion.p>
      
      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-4 font-display text-2xl text-white drop-shadow-md"
      >
        {winningGift.title}
      </motion.h3>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-2 text-sm text-white/80"
      >
        💰 Estimated price: {formatGiftPrice(winningGift)}
      </motion.p>
      
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="mt-6 rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm"
      >
        <p className="text-base leading-relaxed text-white/90">{verdict.reason}</p>
      </motion.div>
    </motion.div>
  );
}