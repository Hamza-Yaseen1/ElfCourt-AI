import { useCourtStore } from "@/store/court-store";
import type { DebateTurn, Gift, Verdict } from "@/lib/validations/gift-response";

export function useCurrentDebateTurn(): DebateTurn | undefined {
  const { giftResponse, currentDebateIndex } = useCourtStore();
  if (!giftResponse) return undefined;
  return giftResponse.debate[currentDebateIndex];
}

export function useSantaVerdict(): Verdict | undefined {
  const { giftResponse } = useCourtStore();
  return giftResponse?.verdict;
}

export function useWinningGift(): Gift | undefined {
  const { giftResponse } = useCourtStore();
  if (!giftResponse) return undefined;
  return giftResponse.gifts.find(
    (gift) => gift.id === giftResponse.verdict.giftId,
  );
}
