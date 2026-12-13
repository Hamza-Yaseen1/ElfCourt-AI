import { Trophy } from "lucide-react";
import type { Gift } from "@/lib/validations/gift-response";
import { formatEstimate } from "./verdict-share";

export function WinningGiftCard({ gift }: { gift: Gift }) {
  const price = formatEstimate(gift.priceEstimate.amount, gift.priceEstimate.currency);

  return (
    <article className="relative overflow-hidden rounded-[28px] border-[3px] border-[#c9a64a] bg-[#fbf6ea] p-6 text-ink-900 shadow-[0_0_0_1px_rgba(201,166,74,0.4),0_0_45px_rgba(212,175,55,0.22),0_24px_60px_rgba(0,0,0,0.4)] sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-12 size-44 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.3),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-[20px] border border-[#d9c28a]/60"
      />

      <div className="relative flex items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(180deg,#e8c766,#b8912e)] text-[#3a2a00] ring-1 ring-[#8a6a1f]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_12px_rgba(120,90,20,0.35)]">
          <Trophy className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#8a6a1f] uppercase">
            Santa&apos;s winner
          </p>
          <p className="text-xs text-[#7b7360]">Chosen by the North Pole Gift Court</p>
        </div>
      </div>

      <h3 className="relative mt-5 font-display text-3xl leading-tight font-semibold break-words text-[#163b2d] sm:text-4xl">
        {gift.title}
      </h3>

      <div className="relative mt-4 rounded-2xl border border-[#e4d9bd] bg-[#f7f0dd] px-4 py-3">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#7a6a3a] uppercase">
          Estimated price
        </p>
        <p className="mt-0.5 font-mono text-3xl font-semibold text-[#4a3a10] sm:text-4xl">{price}</p>
      </div>

      <p className="relative mt-4 text-sm leading-6 break-words text-[#4a5a50] sm:text-base sm:leading-7">
        {gift.description}
      </p>

      <div className="relative mt-5 rounded-2xl border border-[#e4d9bd] border-l-4 border-l-[#c9a64a] bg-[#f4ecd8] p-4">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8a6a1f] uppercase">
          Why it fits
        </p>
        <p className="mt-1 text-base leading-7 break-words text-[#3b4d42]">{gift.whyItFits}</p>
      </div>

      <p className="relative mt-3 text-xs text-[#7b7360]">
        Prices are estimates, not live retailer prices.
      </p>
    </article>
  );
}
