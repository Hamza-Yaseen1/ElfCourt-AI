"use client";

import { useState } from "react";
import { Copy, Gift, PencilLine, RotateCcw, Share2 } from "lucide-react";
import type { GiftResponse } from "@/lib/validations/gift-response";
import { buildSharePayload, buildVerdictText } from "./verdict-share";

interface VerdictActionsProps {
  recipientName: string;
  response: GiftResponse;
  onReplay?: () => void;
  onStartNewSearch?: () => void;
  onEditDetails?: () => void;
}

const buttonBase =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400 disabled:cursor-not-allowed sm:w-auto";

const primaryButton = `${buttonBase} bg-gold-500 text-[#2b1f00] hover:bg-gold-400`;
const shareButton = `${buttonBase} border border-gold-400/60 bg-transparent text-gold-400 hover:bg-gold-500/10`;
const secondaryButton = `${buttonBase} border border-snow-50/25 bg-transparent text-snow-50 hover:bg-snow-50/10`;

export function VerdictActions({
  recipientName,
  response,
  onReplay,
  onStartNewSearch,
  onEditDetails,
}: VerdictActionsProps) {
  const [notice, setNotice] = useState<string | null>(null);
  const [fallbackText, setFallbackText] = useState<string | null>(null);

  async function copyText(text: string, successMessage: string): Promise<void> {
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }
      await navigator.clipboard.writeText(text);
      setFallbackText(null);
      setNotice(successMessage);
    } catch {
      setNotice(null);
      setFallbackText(text);
    }
  }

  function handleCopy(): void {
    void copyText(buildVerdictText({ recipientName, response }), "Verdict copied to your clipboard.");
  }

  async function handleShare(): Promise<void> {
    const payload = buildSharePayload({ recipientName, response });
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share(payload);
        setNotice("Verdict shared.");
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await copyText(payload.text, "Sharing isn't available here - verdict copied instead.");
  }

  return (
    <div className="rounded-[24px] border border-gold-500/25 bg-[#0b3d2e]/85 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <button type="button" onClick={handleCopy} className={primaryButton}>
          <Copy className="size-4" aria-hidden="true" />
          Copy verdict
        </button>
        <button type="button" onClick={() => void handleShare()} className={shareButton}>
          <Share2 className="size-4" aria-hidden="true" />
          Share verdict
        </button>
        {onReplay || onStartNewSearch || onEditDetails ? (
          <div className="flex flex-col gap-3 sm:ml-auto sm:flex-row sm:flex-wrap">
            {onReplay ? (
              <button type="button" onClick={onReplay} className={secondaryButton}>
                <RotateCcw className="size-4" aria-hidden="true" />
                Replay debate
              </button>
            ) : null}
            {onStartNewSearch ? (
              <button type="button" onClick={onStartNewSearch} className={secondaryButton}>
                <Gift className="size-4" aria-hidden="true" />
                Find another gift
              </button>
            ) : null}
            {onEditDetails ? (
              <button type="button" onClick={onEditDetails} className={secondaryButton}>
                <PencilLine className="size-4" aria-hidden="true" />
                Edit details
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      <div aria-live="polite" className="min-h-5">
        {notice ? <p className="mt-3 text-sm text-gold-400">{notice}</p> : null}
      </div>

      {fallbackText ? (
        <div className="mt-2">
          <p className="text-xs text-snow-50/70">
            Copying isn&apos;t available here - select and copy the text below:
          </p>
          <textarea
            readOnly
            value={fallbackText}
            onFocus={(event) => event.currentTarget.select()}
            aria-label="Verdict text to copy manually"
            className="mt-2 h-32 w-full rounded-xl border border-snow-50/20 bg-[#06281c] p-3 font-mono text-xs text-snow-50"
          />
        </div>
      ) : null}
    </div>
  );
}
