"use client";

import { Pencil } from "lucide-react";
import type { GiftFinderDraft } from "@/store/gift-finder-store";

function fmt(currency: string, n: number) {
  const sym = ({ USD: "$", EUR: "?", GBP: "?", PKR: "Rs " } as const)[currency as "USD" | "EUR" | "GBP" | "PKR"] ?? "";
  return `${sym}${n.toLocaleString()}`;
}

function Row({ label, value, onEdit, editLabel }: { label: string; value: React.ReactNode; onEdit: () => void; editLabel: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#e1e8e2] py-3 last:border-b-0">
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#6d7d74] uppercase">{label}</p>
        <div className="mt-1 text-sm leading-6 text-[#22362d]">{value}</div>
      </div>
      <button type="button" onClick={onEdit} className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium text-[#2f5f49] hover:bg-[#edf4f0]">
        <Pencil className="size-3.5" aria-hidden="true" />
        <span>{editLabel}</span>
      </button>
    </div>
  );
}

export function GiftSummary({ draft, onEdit }: { draft: GiftFinderDraft; onEdit: (step: 0 | 1 | 2 | 3) => void }) {
  return (
    <div className="rounded-2xl border border-[#d8e4dc] bg-[#fbfdfb]/80 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#173b2d]">Review your details</p>
          <p className="mt-1 text-sm text-[#64746c]">Make sure everything looks right before the elves start debating.</p>
        </div>
      </div>
      <div className="mt-2">
        <Row label="Recipient" value={draft.recipientName || <span className="text-[#8a9690]">Not added yet</span>} onEdit={() => onEdit(0)} editLabel="Edit" />
        <Row label="Relationship" value={draft.relationship || <span className="text-[#8a9690]">Not specified</span>} onEdit={() => onEdit(0)} editLabel="Edit" />
        <Row label="Interests" value={draft.interests.length ? (
          <div className="flex flex-wrap gap-1.5">
            {draft.interests.map((i) => <span key={i} className="rounded-full bg-[#edf4ef] px-2.5 py-1 text-xs font-medium text-[#2a4a3c]">{i}</span>)}
          </div>
        ) : <span className="text-[#8a9690]">No interests selected</span>} onEdit={() => onEdit(1)} editLabel="Edit" />
        <Row label="Budget" value={`${fmt(draft.budget.currency, draft.budget.min)} to ${fmt(draft.budget.currency, draft.budget.max)} (${draft.budget.currency})`} onEdit={() => onEdit(2)} editLabel="Edit" />
        <Row label="Notes" value={draft.notes ? <span className="whitespace-pre-wrap">{draft.notes}</span> : <span className="text-[#8a9690]">No extra notes</span>} onEdit={() => onEdit(3)} editLabel="Edit" />
      </div>
    </div>
  );
}
