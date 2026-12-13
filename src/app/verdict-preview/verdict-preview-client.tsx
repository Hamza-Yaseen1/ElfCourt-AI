"use client";

import { useState } from "react";
import { SantaVerdict } from "@/components/verdict";
import { mockCourtResponse } from "@/store/mock-court-fixture";
import type { GiftResponse } from "@/lib/validations/gift-response";

const base: GiftResponse = mockCourtResponse;

const longTitleResponse: GiftResponse = {
  ...base,
  gifts: base.gifts.map((gift) =>
    gift.id === base.verdict.giftId
      ? {
          ...gift,
          title:
            "Deluxe Handcrafted Arduino Robotics Starter Kit with Sensors, Servos and Illustrated Project Guide",
        }
      : gift,
  ),
};

const longReasonResponse: GiftResponse = {
  ...base,
  verdict: {
    ...base.verdict,
    reason:
      "Oliver made the sensible case for durability, Rosie reminded us that a gift should make someone feel seen, and Ziggy's surprise factor was genuinely tempting. The Arduino kit wins because it is practical, personal and playful at once - it respects the budget while giving Hamza something he can build, break, and brag about. A rare unanimous-ish decision, ho ho ho.",
  },
};

const pkrResponse: GiftResponse = {
  ...base,
  gifts: base.gifts.map((gift) => ({
    ...gift,
    priceEstimate: { amount: Math.round(gift.priceEstimate.amount * 280), currency: "PKR" as const },
  })),
};

const missingRunnerUpResponse: GiftResponse = {
  ...base,
  verdict: { ...base.verdict, runnerUpId: "gift-not-in-this-response" },
};

const missingWinnerResponse: GiftResponse = {
  ...base,
  verdict: { ...base.verdict, giftId: "gift-not-in-this-response" },
};

const variants = [
  { key: "normal", label: "Normal winning gift", recipientName: "Hamza", response: base },
  {
    key: "long-title",
    label: "Long gift title + long recipient name",
    recipientName: "Bartholomew Montgomery Finch III",
    response: longTitleResponse,
  },
  { key: "long-reason", label: "Long Santa reasoning", recipientName: "Hamza", response: longReasonResponse },
  { key: "pkr", label: "PKR currency", recipientName: "Bilal", response: pkrResponse },
  { key: "missing-runner-up", label: "Missing runner-up", recipientName: "Hamza", response: missingRunnerUpResponse },
  { key: "missing-winner", label: "Missing winner fallback", recipientName: "Hamza", response: missingWinnerResponse },
] as const;

export function VerdictPreviewClient() {
  const [lastAction, setLastAction] = useState<string | null>(null);
  const log = (name: string) => setLastAction(`${name} (${new Date().toLocaleTimeString()})`);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div className="rounded-2xl border border-[#d8cfb8] bg-[#fbf6ea] p-4 text-ink-900">
        <p className="text-xs font-semibold tracking-[0.16em] text-[#7a6a3a] uppercase">Development only</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-[#163b2d]">Santa&apos;s Verdict preview</h1>
        <p className="mt-2 text-sm text-[#5d6d65]">
          Variants derived from the validated mock court fixture. Callbacks are logged locally and never touch the
          user session.
        </p>
        <p className="mt-2 font-mono text-xs text-[#5a4a1a]" aria-live="polite">
          Last callback: {lastAction ?? "none yet"}
        </p>
      </div>

      {variants.map((variant) => (
        <section key={variant.key} className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-gold-400">{variant.label}</h2>
          <SantaVerdict
            recipientName={variant.recipientName}
            response={variant.response}
            onReplay={() => log("Replay debate")}
            onStartNewSearch={() => log("Find another gift")}
            onEditDetails={() => log("Edit details")}
          />
        </section>
      ))}
    </div>
  );
}
