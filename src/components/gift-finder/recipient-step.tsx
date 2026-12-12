"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RELATIONSHIP_OPTIONS } from "@/lib/constants/gift-finder";
import { cn } from "@/lib/utils";
import { Briefcase, Heart, User, Users, Baby, GraduationCap, Smile, UserRound } from "lucide-react";

const icons: Record<string, React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>> = {
  Partner: Heart, Spouse: Heart, Friend: Smile, Sibling: Users, Parent: UserRound, Child: Baby, Coworker: Briefcase, Teacher: GraduationCap, Other: User,
};

export function RecipientStep({
  value,
  onChange,
  errors,
}: {
  value: { recipientName: string; relationship: string };
  onChange: (patch: Partial<{ recipientName: string; relationship: string }>) => void;
  errors: { recipientName?: string; relationship?: string };
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-accent text-2xl text-[#8f2f2f]">The details matter</p>
        <h2 data-step-heading tabIndex={-1} className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#163b2d] outline-none sm:text-[2.2rem]">Who are we gifting?</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#5d6d65] sm:text-base">Start with the basics so the elves know who they&apos;re shopping for.</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="recipientName" className="text-sm font-semibold text-[#244236]">Recipient name <span className="text-[#b04a4a]">*</span></Label>
        <Input
          id="recipientName"
          name="recipientName"
          value={value.recipientName}
          onChange={(e) => onChange({ recipientName: e.target.value })}
          placeholder="e.g. Maya"
          maxLength={60}
          aria-invalid={!!errors.recipientName}
          aria-describedby={errors.recipientName ? "recipientName-error" : undefined}
          className="min-h-12 rounded-xl border-[#ccd9d1] bg-white/80 px-4 text-base text-[#1f342c] placeholder:text-[#8a9690]"
        />
        <div className="flex items-center justify-between gap-3">
          {errors.recipientName ? <p id="recipientName-error" className="text-sm text-[#b04a4a]">{errors.recipientName}</p> : <span />}
          <p className="ml-auto text-xs text-[#74837b]">{value.recipientName.length}/60</p>
        </div>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[#244236]">Relationship <span className="font-normal text-[#6a7a71]">(optional)</span></legend>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {RELATIONSHIP_OPTIONS.map((option) => {
            const Icon = icons[option] ?? User;
            const selected = value.relationship === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => onChange({ relationship: selected ? "" : option })}
                aria-pressed={selected}
                className={cn(
                  "flex min-h-12 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition duration-200",
                  selected
                    ? "border-[#2f7a57] bg-[#e8f3ec] text-[#173b2d] shadow-[0_6px_16px_rgba(47,122,87,0.10)]"
                    : "border-[#d7e2db] bg-white/70 text-[#41544b] hover:border-[#a9c3b5] hover:bg-white",
                )}
              >
                <Icon className={cn("size-4 shrink-0", selected ? "text-[#2f7a57]" : "text-[#6f8078]")} aria-hidden={true} />
                <span>{option}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
