import { CharacterImage } from "@/components/common";
import { cn, formatGiftPrice } from "@/lib/utils";
import type { Gift } from "@/lib/validations/gift-response";
import type { ElfCharacter } from "@/types/app";
import { SpeakerIndicator } from "./speaker-indicator";

interface ElfPanelProps {
  character: ElfCharacter;
  isActive: boolean;
  supportedGift?: Gift;
  isWinner: boolean;
}

export function ElfPanel({ character, isActive, supportedGift, isWinner }: ElfPanelProps) {
  return (
    <article
      className={cn(
        "relative flex h-full items-center gap-4 rounded-2xl border p-4",
        isActive || isWinner
          ? "border-gold-400/80 bg-surface/80 shadow-[0_0_32px_rgba(212,175,55,0.45)]"
          : "border-border-soft bg-surface/50",
      )}
    >
      {isActive ? <SpeakerIndicator /> : null}
      <CharacterImage
        character={character.image}
        className="h-32 w-32 shrink-0"
        imageClassName="drop-shadow-[0_12px_22px_rgba(0,0,0,0.4)]"
        sizes="128px"
      />
      <div className="flex flex-col gap-1">
        <h3 className="font-display text-xl text-snow-50">{character.name}</h3>
        {supportedGift ? (
          <>
            <p className="text-sm text-snow-50">{supportedGift.title}</p>
            <p className="text-sm text-text-muted">Estimated price: {formatGiftPrice(supportedGift)}</p>
          </>
        ) : null}
      </div>
    </article>
  );
}
