import { BrandLogo } from "@/components/common";
import Link from "next/link";
import type { GiftRequest } from "@/lib/validations/gift-request";
import type { CourtPhase } from "@/store/court-store";
import { cn } from "@/lib/utils";

const phaseLabels: Record<CourtPhase, string> = {
  idle: "Idle",
  collecting: "Collecting",
  ready: "Ready",
  loading: "Deliberating",
  debating: "Debating",
  verdict: "Verdict",
  error: "Error",
};

interface CourtroomHeaderProps {
  submittedRequest: GiftRequest;
  phase: CourtPhase;
}

export function CourtroomHeader({ submittedRequest, phase }: CourtroomHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold-500/20 bg-surface/70 p-4 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <BrandLogo className="w-16 sm:w-20" />
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-gold-400">
            Gift Court is now in session
          </p>
          <h1 className="font-display text-2xl text-snow-50">
            Finding the perfect gift for {submittedRequest.recipientName}
          </h1>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4 text-sm text-text-muted">
        <span>
          {submittedRequest.budget.min}–{submittedRequest.budget.max}{" "}
          {submittedRequest.budget.currency}
        </span>
        <span>Phase: {phaseLabels[phase]}</span>
        <Link
          href="/gift-finder"
          className={cn(
            "rounded-lg border border-gold-500/40 px-3 py-2 text-sm font-medium text-gold-400",
            "hover:bg-gold-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400",
          )}
        >
          Return to Gift Finder
        </Link>
      </div>
    </header>
  );
}
