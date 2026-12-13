import { CharacterImage } from "@/components/common";
import { cn, formatGiftPrice } from "@/lib/utils";
import type { Gift } from "@/lib/validations/gift-response";
import type { ElfCharacter } from "@/types/app";
import { SpeakerIndicator } from "./speaker-indicator";
import { motion } from "framer-motion";
import { Trophy } from "lucide-react";

interface ElfPanelProps {
  character: ElfCharacter;
  isActive: boolean;
  supportedGift?: Gift;
  isWinner: boolean;
}

export function ElfPanel({ character, isActive, supportedGift, isWinner }: ElfPanelProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
      className={cn(
        "relative flex h-full flex-col items-center gap-4 overflow-hidden rounded-3xl border p-6 backdrop-blur-xl transition-all duration-300",
        isActive || isWinner
          ? "border-gold-400/60 bg-gradient-to-br from-white/25 to-white/10 shadow-[0_0_40px_rgba(212,175,55,0.5)]"
          : "border-white/20 bg-gradient-to-br from-white/15 to-white/5 shadow-xl hover:border-white/30",
      )}
    >
      {/* Glassmorphism shine effect */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/20 via-transparent to-transparent opacity-50" />
      
      {/* Active speaker indicator */}
      {isActive && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute right-4 top-4 z-10"
        >
          <SpeakerIndicator />
        </motion.div>
      )}
      
      {/* Winner badge */}
      {isWinner && (
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
          className="absolute left-4 top-4 z-10 flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-gold-400 to-gold-600 shadow-lg shadow-gold-500/50"
        >
          <Trophy className="size-5 text-white" aria-hidden="true" />
        </motion.div>
      )}
      
      <div className="relative z-10 flex flex-col items-center gap-3">
        <motion.div
          whileHover={{ scale: 1.05, rotate: 5 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <CharacterImage
            character={character.image}
            className="h-28 w-28 shrink-0"
            imageClassName="drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)]"
            sizes="112px"
          />
        </motion.div>
        
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="font-display text-xl text-white drop-shadow-md">{character.name}</h3>
          <p className="text-xs text-white/70">{character.role}</p>
        </div>
        
        {supportedGift && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-2 w-full rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm"
          >
            <p className="text-sm font-medium text-white">{supportedGift.title}</p>
            <p className="mt-1 text-xs text-white/70">
              💰 {formatGiftPrice(supportedGift)}
            </p>
          </motion.div>
        )}
      </div>
    </motion.article>
  );
}
