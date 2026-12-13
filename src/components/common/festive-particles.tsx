"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  emoji: string;
  rotation: number;
  rotationSpeed: number;
}

const EMOJIS = ["❄️", "🎄", "🎁", "⭐", "🔔", "🎅", "🤶", "⛄"];

export function FestiveParticles({ count = 15 }: { count?: number }) {
  const reduceMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (reduceMotion) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    const resize = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Initialize particles
    particlesRef.current = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 20 + 15,
      speed: Math.random() * 0.5 + 0.2,
      emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 2,
    }));

    // Animation loop
    const animate = () => {
      const currentCtx = canvasRef.current?.getContext("2d");
      const currentCanvas = canvasRef.current;
      if (!currentCtx || !currentCanvas) return;
      
      currentCtx.clearRect(0, 0, currentCanvas.width, currentCanvas.height);

      particlesRef.current.forEach((particle) => {
        // Update position
        particle.y += particle.speed;
        particle.rotation += particle.rotationSpeed;

        // Wrap around
        if (particle.y > currentCanvas.height + particle.size) {
          particle.y = -particle.size;
          particle.x = Math.random() * currentCanvas.width;
        }

        // Draw particle
        currentCtx.save();
        currentCtx.translate(particle.x, particle.y);
        currentCtx.rotate((particle.rotation * Math.PI) / 180);
        currentCtx.font = `${particle.size}px Arial`;
        currentCtx.textAlign = "center";
        currentCtx.textBaseline = "middle";
        currentCtx.fillText(particle.emoji, 0, 0);
        currentCtx.restore();
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [count, reduceMotion]);

  if (reduceMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50 opacity-40"
      aria-hidden="true"
    />
  );
}
