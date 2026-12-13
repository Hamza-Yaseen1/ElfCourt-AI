"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface ConfettiPiece {
  x: number;
  y: number;
  rotation: number;
  rotationSpeed: number;
  velocity: { x: number; y: number };
  color: string;
  size: number;
}

const COLORS = [
  "#FFD700", // Gold
  "#FF0000", // Red
  "#00FF00", // Green
  "#FFFFFF", // White
  "#FF69B4", // Pink
  "#4169E1", // Royal Blue
];

export function ConfettiCelebration({ trigger }: { trigger: boolean }) {
  const reduceMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const confettiRef = useRef<ConfettiPiece[]>([]);
  const animationRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!trigger || reduceMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Create confetti pieces
    const pieceCount = reduceMotion ? 30 : 100;
    confettiRef.current = Array.from({ length: pieceCount }, () => ({
      x: canvas.width / 2,
      y: canvas.height / 2,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      velocity: {
        x: (Math.random() - 0.5) * 15,
        y: (Math.random() - 0.5) * 15 - 5,
      },
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: Math.random() * 8 + 4,
    }));

    let startTime = Date.now();
    const duration = 3000; // 3 seconds

    const animate = () => {
      const currentCtx = canvasRef.current?.getContext("2d");
      const currentCanvas = canvasRef.current;
      if (!currentCtx || !currentCanvas) return;

      const elapsed = Date.now() - startTime;
      if (elapsed > duration) {
        currentCtx.clearRect(0, 0, currentCanvas.width, currentCanvas.height);
        return;
      }

      currentCtx.clearRect(0, 0, currentCanvas.width, currentCanvas.height);

      confettiRef.current.forEach((piece) => {
        // Update physics
        piece.velocity.y += 0.3; // Gravity
        piece.x += piece.velocity.x;
        piece.y += piece.velocity.y;
        piece.rotation += piece.rotationSpeed;

        // Draw confetti piece
        currentCtx.save();
        currentCtx.translate(piece.x, piece.y);
        currentCtx.rotate((piece.rotation * Math.PI) / 180);
        currentCtx.fillStyle = piece.color;
        currentCtx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size);
        currentCtx.restore();
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [trigger, reduceMotion]);

  if (reduceMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50"
      aria-hidden="true"
    />
  );
}
