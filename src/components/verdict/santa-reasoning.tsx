import { CharacterImage } from "@/components/common/character-image";
import { CHARACTER_ASSETS } from "@/lib/constants/assets";

export function SantaReasoning({ reason }: { reason: string }) {
  return (
    <section
      aria-labelledby="santa-reason-heading"
      className="rounded-[24px] border border-gold-500/30 bg-[#fbf6ea]/95 p-5 text-ink-900 sm:p-6"
    >
      <div className="flex items-start gap-4">
        <div className="w-12 shrink-0 sm:w-14">
          <CharacterImage character={CHARACTER_ASSETS.santa} sizes="56px" />
        </div>
        <div className="min-w-0">
          <h3
            id="santa-reason-heading"
            className="font-display text-xl font-semibold text-[#163b2d] sm:text-2xl"
          >
            Why Santa chose this gift
          </h3>
          <blockquote className="mt-2 border-l-2 border-gold-500/60 pl-4 text-base leading-7 break-words text-[#33463c]">
            {reason}
          </blockquote>
        </div>
      </div>
    </section>
  );
}
