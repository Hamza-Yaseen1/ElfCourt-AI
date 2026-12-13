"use client";

import { motion, useReducedMotion } from "framer-motion";

type Particle = {
  left: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
  drift: number;
};

const GOLD_SHADES = ["#D4AF37", "#E8C766", "#F3E3A8"] as const;
const PARTICLE_COUNT = 12;

/** Deterministic LCG so server and client render identical particle positions. */
function createParticles(): Particle[] {
  let seed = 20261213;
  const rand = (): number => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: PARTICLE_COUNT }, (_, index) => ({
    left: Math.round(rand() * 100),
    delay: Math.round(rand() * 40) / 100,
    duration: 1.4 + rand() * 0.6,
    size: 3 + Math.round(rand() * 3),
    color: GOLD_SHADES[index % GOLD_SHADES.length] ?? GOLD_SHADES[0],
    drift: Math.round(rand() * 48 - 24),
  }));
}

const PARTICLES = createParticles();

/** One-shot gold confetti; stops on its own, never blocks input, skipped for reduced motion. */
export function VerdictCelebration() {
  const reduce = useReducedMotion();
  if (reduce) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {PARTICLES.map((particle, index) => (
        <motion.span
          key={index}
          className="absolute top-0 rounded-full"
          style={{
            left: `${particle.left}%`,
            width: particle.size,
            height: particle.size,
            backgroundColor: particle.color,
          }}
          initial={{ y: -16, x: 0, opacity: 0 }}
          animate={{ y: 200, x: particle.drift, opacity: [0, 0.9, 0] }}
          transition={{ duration: particle.duration, delay: particle.delay, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}
