import { ELF_CHARACTERS } from "@/lib/constants/characters";
import type { DebateTurn, Gift } from "@/lib/validations/gift-response";
import { formatGiftPrice } from "@/lib/utils";

interface GiftListProps {
  gifts: Gift[];
  debate: DebateTurn[];
}

export function GiftList({ gifts, debate }: GiftListProps) {
  return (
    <section aria-label="Gift recommendations">
      <details className="rounded-2xl border border-border-soft bg-surface/70">
        <summary className="cursor-pointer list-none px-4 py-3 font-display text-lg text-snow-50">
          View all gift recommendations
        </summary>
        <ul className="flex flex-col gap-2 px-4 pb-4">
          {gifts.map((gift) => {
            const supporters = debate
              .filter((turn) => turn.favoredGiftId === gift.id)
              .map((turn) => turn.elf);
            return (
              <li
                key={gift.id}
                className="rounded-xl border border-border-soft bg-[#f6efe2] p-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-display text-base text-ink-900">{gift.title}</span>
                  <span className="text-sm text-ink-900/70">{formatGiftPrice(gift)}</span>
                </div>
                {supporters.length > 0 ? (
                  <p className="mt-1 text-xs uppercase tracking-[0.12em] text-ink-900/70">
                    Supported by:{" "}
                    {supporters.map((id) => ELF_CHARACTERS[id].name).join(", ")}
                  </p>
                ) : null}
                <p className="mt-1 text-sm text-ink-900/90">{gift.description}</p>
                <p className="text-sm italic text-ink-900/80">{gift.whyItFits}</p>
              </li>
            );
          })}
        </ul>
      </details>
    </section>
  );
}
