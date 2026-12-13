import { ELF_CHARACTERS } from "@/lib/constants/characters";
import type { DebateTurn, Gift } from "@/lib/validations/gift-response";
import { formatGiftPrice } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Gift as GiftIcon, Sparkles } from "lucide-react";
import { useState } from "react";

interface GiftListProps {
  gifts: Gift[];
  debate: DebateTurn[];
}

export function GiftList({ gifts, debate }: GiftListProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      aria-label="Gift recommendations"
      className="relative overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-xl"
    >
      {/* Glassmorphism shine */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-transparent opacity-50" />
      
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative z-10 flex w-full cursor-pointer items-center justify-between px-6 py-4 text-left transition-colors hover:bg-white/5"
      >
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-white/30 to-white/10">
            <GiftIcon className="size-5 text-white" aria-hidden="true" />
          </div>
          <span className="font-display text-lg text-white drop-shadow-md">
            View all gift recommendations ({gifts.length})
          </span>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronDown className="size-5 text-white" aria-hidden="true" />
        </motion.div>
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="relative z-10 overflow-hidden"
          >
            <ul className="flex flex-col gap-3 px-6 pb-6">
              {gifts.map((gift, index) => {
                const supporters = debate
                  .filter((turn) => turn.favoredGiftId === gift.id)
                  .map((turn) => turn.elf);
                
                return (
                  <motion.li
                    key={gift.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="relative overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-br from-white/20 to-white/5 p-4 backdrop-blur-sm transition-all hover:border-white/30 hover:shadow-lg"
                  >
                    {/* Gift card shine */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent opacity-50" />
                    
                    <div className="relative z-10">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="size-4 text-gold-400" aria-hidden="true" />
                          <span className="font-display text-base text-white">{gift.title}</span>
                        </div>
                        <span className="text-sm font-medium text-white/90">
                          {formatGiftPrice(gift)}
                        </span>
                      </div>
                      
                      {supporters.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {supporters.map((id) => (
                            <span
                              key={id}
                              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs text-white"
                            >
                              ✨ {ELF_CHARACTERS[id].name}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      <p className="mt-3 text-sm leading-relaxed text-white/90">
                        {gift.description}
                      </p>
                      
                      <p className="mt-2 text-sm italic text-white/70">
                        💭 {gift.whyItFits}
                      </p>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
