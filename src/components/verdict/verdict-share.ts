import type { Currency } from "@/lib/validations/gift-request";
import type { Gift, GiftResponse } from "@/lib/validations/gift-response";

export const APP_NAME = "ElfCourt AI";
export const SCORE_MAX = 10;

/** Formats an estimated price for any currency allowed by the request schema. */
export function formatEstimate(amount: number, currency: Currency, locale = "en-US"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

export function findGiftById(response: GiftResponse, id: string | undefined): Gift | undefined {
  if (!id) return undefined;
  return response.gifts.find((gift) => gift.id === id);
}

/** The winner comes from verdict.giftId - never assume gifts[0]. */
export function resolveWinner(response: GiftResponse): Gift | undefined {
  return findGiftById(response, response.verdict.giftId);
}

/** Hides the runner-up when missing, unresolvable, or identical to the winner. */
export function resolveRunnerUp(response: GiftResponse): Gift | undefined {
  const id = response.verdict.runnerUpId;
  if (!id || id === response.verdict.giftId) return undefined;
  return findGiftById(response, id);
}

/** Maps a 0-10 elf score to a clamped percentage (range defined by the schema). */
export function scorePercent(score: number, max = SCORE_MAX): number {
  if (max <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((score / max) * 100)));
}

/** Clamps a score to an integer within 0-10 for display. */
export function clampScore(score: number): number {
  return Math.max(0, Math.min(SCORE_MAX, Math.round(score)));
}

/**
 * Clean copy text: recipient name, winner, estimate, Santa's reason, branding.
 * Intentionally excludes notes, the request payload, internal ids, and API metadata.
 */
export function buildVerdictText(args: { recipientName: string; response: GiftResponse }): string {
  const winner = resolveWinner(args.response);
  const lines = [
    `${APP_NAME} - Santa's verdict`,
    `Recipient: ${args.recipientName}`,
    winner
      ? `Winning gift: ${winner.title}`
      : "Winning gift: unavailable in this response",
    winner
      ? `Estimated price: ${formatEstimate(winner.priceEstimate.amount, winner.priceEstimate.currency)}`
      : null,
    `Santa's reasoning: ${args.response.verdict.reason}`,
    "Prices are estimates, not live retailer prices.",
  ];
  return lines.filter((line): line is string => line !== null).join("\n");
}

/** Share payload for the Web Share API - text only, no internal data. */
export function buildSharePayload(args: {
  recipientName: string;
  response: GiftResponse;
}): { title: string; text: string } {
  return {
    title: `${APP_NAME} - Santa's verdict for ${args.recipientName}`,
    text: buildVerdictText(args),
  };
}
