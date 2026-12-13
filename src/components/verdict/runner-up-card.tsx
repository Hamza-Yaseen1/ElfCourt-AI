import type { Gift } from "@/lib/validations/gift-response";
import { formatEstimate } from "./verdict-share";

export function RunnerUpCard({ gift }: { gift: Gift }) {
  const price = formatEstimate(gift.priceEstimate.amount, gift.priceEstimate.currency);

  return (
    <article className="rounded-[24px] border border-[#d8cfb8] bg-[#f4eee0]/90 p-5 text-ink-900">
      <p className="text-xs font-semibold tracking-[0.16em] text-[#7a6a3a] uppercase">Runner-up</p>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-xl font-semibold break-words text-[#2c3e33]">{gift.title}</h3>
        <p className="font-mono text-sm text-[#5a4a1a]">{price}</p>
      </div>
      <p className="mt-1 line-clamp-2 text-sm leading-6 text-[#5d6d65]">{gift.description}</p>
    </article>
  );
}
