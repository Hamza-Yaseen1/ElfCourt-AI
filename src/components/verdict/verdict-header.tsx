import { Star } from "lucide-react";
import { CharacterImage } from "@/components/common/character-image";
import { CHARACTER_ASSETS } from "@/lib/constants/assets";

export function VerdictHeader({ recipientName }: { recipientName: string }) {
  return (
    <header className="relative mx-auto flex max-w-2xl flex-col items-center text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-1/2 flex w-full max-w-md -translate-x-1/2 items-center justify-between px-2 text-gold-400/70"
      >
        <Star className="size-3" />
        <Star className="size-2" />
        <Star className="size-4" />
        <Star className="size-2" />
        <Star className="size-3" />
      </div>

      <div className="relative w-36 sm:w-44">
        <div
          aria-hidden="true"
          className="absolute inset-x-3 bottom-1 h-10 rounded-full bg-[radial-gradient(ellipse,rgba(212,175,55,0.35),transparent_70%)] blur-md"
        />
        <CharacterImage
          character={CHARACTER_ASSETS.santa}
          sizes="(max-width: 640px) 144px, 176px"
          imageClassName="relative drop-shadow-[0_18px_32px_rgba(0,0,0,0.5)]"
        />
      </div>

      <p className="mt-3 text-xs font-semibold tracking-[0.28em] text-gold-400 uppercase">
        The North Pole Gift Court
      </p>
      <h2
        id="santa-verdict-title"
        className="mt-2 font-display text-4xl font-semibold text-snow-50 sm:text-5xl"
      >
        Santa Has Spoken!
      </h2>
      <p className="mt-3 text-base text-snow-50/80 sm:text-lg">
        The perfect gift for{" "}
        <span className="font-accent text-2xl text-gold-400 sm:text-3xl">{recipientName}</span> is...
      </p>
    </header>
  );
}
