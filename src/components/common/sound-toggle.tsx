"use client";

import { Volume2, VolumeX } from "lucide-react";
import { motion } from "framer-motion";
import { useSoundEffects } from "@/hooks/use-sound-effects";

export function SoundToggle() {
  const { enabled, toggleSound, playSound } = useSoundEffects();

  const handleToggle = () => {
    toggleSound();
    if (!enabled) {
      // Play test sound when enabling
      setTimeout(() => playSound("bell"), 100);
    }
  };

  return (
    <motion.button
      type="button"
      onClick={handleToggle}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="fixed bottom-6 left-6 z-50 flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-white/20 to-white/10 backdrop-blur-xl border border-white/30 shadow-lg transition-colors hover:from-white/30 hover:to-white/20"
      aria-label={enabled ? "Mute sound effects" : "Enable sound effects"}
      title={enabled ? "Sound On" : "Sound Off"}
    >
      {enabled ? (
        <Volume2 className="size-5 text-white drop-shadow-md" aria-hidden="true" />
      ) : (
        <VolumeX className="size-5 text-white/60 drop-shadow-md" aria-hidden="true" />
      )}
    </motion.button>
  );
}
