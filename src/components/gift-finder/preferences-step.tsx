"use client";

import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { APP_CONFIG } from "@/lib/constants/app";

const EXAMPLES = [
  "They already own headphones.",
  "Loves handmade or personalized gifts.",
  "Prefers practical things over decor.",
  "Avoid strong fragrances.",
];

export function PreferencesStep({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-accent text-2xl text-[#8f2f2f]">The secret clues</p>
        <h2 data-step-heading tabIndex={-1} className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#163b2d] outline-none sm:text-[2.2rem]">Anything else we should know?</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#5d6d65] sm:text-base">Optional details help Santa make a smarter final call.</p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="notes" className="text-sm font-semibold text-[#244236]">Additional preferences <span className="font-normal text-[#6a7a71]">(optional)</span></Label>
          <p className={`text-xs ${value.length > APP_CONFIG.maxNotesLength - 40 ? "text-[#a05a2a]" : "text-[#74837b]"}`}>{value.length}/{APP_CONFIG.maxNotesLength}</p>
        </div>
        <Textarea
          id="notes"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            // Prevent Enter key from submitting the form
            if (e.key === 'Enter' && !e.shiftKey) {
              e.stopPropagation();
            }
          }}
          maxLength={APP_CONFIG.maxNotesLength}
          placeholder="They already own headphones, love handmade gifts, and prefer practical things."
          aria-invalid={!!errorsafe(error)}
          aria-describedby={error ? "notes-error" : "notes-help"}
          className="min-h-[140px] rounded-xl border-[#ccd9d1] bg-white/80 px-4 py-3 text-base leading-7 text-[#1f342c] placeholder:text-[#8a9690]"
        />
        {error ? <p id="notes-error" className="text-sm text-[#b04a4a]">{error}</p> : <p id="notes-help" className="text-xs text-[#6f7f76]">A few helpful details are enough. You can leave this blank.</p>}
      </div>

      <div className="rounded-2xl border border-[#dce7e0] bg-[#f7faf7]/80 p-4">
        <p className="text-sm font-semibold text-[#244236]">Helpful examples</p>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {EXAMPLES.map((ex) => (
            <li key={ex} className="text-sm leading-6 text-[#5e6e66]">
              <span className="mr-2 text-[#9a6a2a]" aria-hidden="true">•</span>{ex}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function errorsafe(e?: string) { return !!e; }
