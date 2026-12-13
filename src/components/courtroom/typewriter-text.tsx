"use client";

import { useState, useEffect, useRef } from "react";

interface TypewriterTextProps {
  text: string;
  /** Typing speed in ms per character (default: 25ms) */
  speed?: number;
  /** Optional callback when typing is complete */
  onComplete?: () => void;
  /** If true, immediately reveal full text */
  revealImmediately?: boolean;
  /** If true, respect reduced motion and reveal instantly */
  reducedMotion?: boolean;
}

export function TypewriterText({
  text,
  speed = 25,
  onComplete,
  revealImmediately = false,
  reducedMotion = false,
}: TypewriterTextProps) {
  const [displayText, setDisplayText] = useState("");
  const [charIndex, setCharIndex] = useState(0);
  const typedRef = useRef<string[]>([]);

  // Track if component is mounted
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Immediately reveal if requested - use setTimeout to avoid setState-in-effect
  useEffect(() => {
    if (revealImmediately) {
      setTimeout(() => {
        setDisplayText(text);
        setCharIndex(text.length);
        if (onComplete) onComplete();
      }, 0);
      return;
    }
  }, [revealImmediately, text, onComplete]);

  // Respect reduced motion - reveal instantly - use setTimeout
  useEffect(() => {
    if (reducedMotion) {
      setTimeout(() => {
        setDisplayText(text);
        setCharIndex(text.length);
        if (onComplete) onComplete();
      }, 0);
      return;
    }
  }, [reducedMotion, text, onComplete]);

  // Start typing animation using setInterval
  useEffect(() => {
    if (revealImmediately || reducedMotion) return;

    let intervalId: NodeJS.Timeout;

    if (charIndex < text.length) {
      intervalId = setInterval(() => {
        if (charIndex < text.length && isMounted.current) {
          const nextChar = text.charAt(charIndex);
          setCharIndex((curr) => curr + 1);
          typedRef.current.push(nextChar);
          setDisplayText(typedRef.current.join(""));
        }
      }, speed);
    }

    return () => clearInterval(intervalId);
  }, [text, charIndex, speed, revealImmediately, reducedMotion, isMounted]);

  // Complete callback
  useEffect(() => {
    if (charIndex >= text.length && !revealImmediately && !reducedMotion) {
      if (onComplete) onComplete();
    }
  }, [charIndex, text.length, revealImmediately, reducedMotion, onComplete]);

  return <span className="relative inline-block">{displayText}{/* cursor can be added here if needed */}</span>;
}