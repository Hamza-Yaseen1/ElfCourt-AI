"use client";

import { useState } from "react";
import { Plus, BookOpen, Gamepad2, Music, Palette, Camera, Dumbbell, Plane, UtensilsCrossed, Laptop, Shirt, Film, Trophy, Flower2, Pizza, Wrench, PawPrint, Coffee, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { InterestChip } from "./interest-chip";
import { INTEREST_SUGGESTIONS } from "@/lib/constants/gift-finder";
import { APP_CONFIG } from "@/lib/constants/app";

const ICONS: Record<string, React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>> = {
  Coffee, Cooking: UtensilsCrossed, Reading: BookOpen, Gaming: Gamepad2, Hiking: Flower2, Music, Art: Palette, Tech: Laptop, Fitness: Dumbbell, Travel: Plane, Movies: Film, Gardening: Flower2,
  Technology: Laptop, Books: BookOpen, Fashion: Shirt, Sports: Trophy, Photography: Camera, Food: Pizza, DIY: Wrench, Pets: PawPrint,
};

const SUGGESTIONS = Array.from(new Set([...INTEREST_SUGGESTIONS, "Technology", "Books", "Fashion", "Sports", "Photography", "Food", "DIY", "Pets"]));

export function InterestsStep({
  interests,
  onToggle,
  onAdd,
  onRemove,
  error,
}: {
  interests: string[];
  onToggle: (interest: string) => void;
  onAdd: (interest: string) => boolean;
  onRemove: (interest: string) => void;
  error?: string;
}) {
  const [custom, setCustom] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  function addCustom() {
    const clean = custom.trim().replace(/\s+/g, " ");
    if (!clean) { setLocalError("Type an interest first."); return; }
    if (clean.length > 40) { setLocalError("Keep custom interests under 40 characters."); return; }
    if (interests.some((i) => i.toLowerCase() === clean.toLowerCase())) { setLocalError("That interest is already added."); return; }
    if (interests.length >= APP_CONFIG.maxInterests) { setLocalError(`You can add up to ${APP_CONFIG.maxInterests} interests.`); return; }
    const ok = onAdd(clean);
    if (ok) { setCustom(""); setLocalError(null); }
  }

  const customInterests = interests.filter((i) => !SUGGESTIONS.some((s) => s.toLowerCase() === i.toLowerCase()));

  return (
    <div className="space-y-6">
      <div>
        <p className="font-accent text-2xl text-[#8f2f2f]">The fun part</p>
        <h2 data-step-heading tabIndex={-1} className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#163b2d] outline-none sm:text-[2.2rem]">What do they love?</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#5d6d65] sm:text-base">Pick a few interests so the elves can argue with better taste.</p>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-[#244236]">Choose interests <span className="text-[#b04a4a]">*</span></p>
          <p className="text-xs text-[#6a7a71]">{interests.length}/{APP_CONFIG.maxInterests} selected</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {SUGGESTIONS.map((interest) => {
            const Icon = ICONS[interest] ?? Sparkles;
            const selected = interests.some((i) => i.toLowerCase() === interest.toLowerCase());
            return (
              <InterestChip key={interest} label={interest} icon={Icon} selected={selected} onToggle={() => { onToggle(interest); setLocalError(null); }} />
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="customInterest" className="text-sm font-semibold text-[#244236]">Add your own</label>
        <div className="flex gap-2">
          <Input
            id="customInterest"
            value={custom}
            onChange={(e) => { setCustom(e.target.value); setLocalError(null); }}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustom(); } }}
            placeholder="e.g. pottery, anime, houseplants"
            maxLength={40}
            className="min-h-12 rounded-xl border-[#ccd9d1] bg-white/80 px-4 text-base text-[#1f342c] placeholder:text-[#8a9690]"
          />
          <Button type="button" variant="outline" onClick={addCustom} className="min-h-12 shrink-0 border-[#cfdad2] bg-white/70 px-4 text-[#244236] hover:bg-white">
            <Plus data-icon="inline-start" aria-hidden="true" />
            Add
          </Button>
        </div>
        <p className="text-xs text-[#6f7f76]">Press Enter or use Add. Duplicates and empty values are ignored.</p>
        {localError ? <p className="text-sm text-[#b04a4a]">{localError}</p> : null}
        {error ? <p className="text-sm text-[#b04a4a]">{error}</p> : null}
      </div>

      {customInterests.length > 0 ? (
        <div>
          <p className="mb-2 text-sm font-semibold text-[#244236]">Your custom interests</p>
          <div className="flex flex-wrap gap-2">
            {customInterests.map((interest) => (
              <InterestChip key={interest} label={interest} selected removable onToggle={() => onRemove(interest)} onRemove={() => onRemove(interest)} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
