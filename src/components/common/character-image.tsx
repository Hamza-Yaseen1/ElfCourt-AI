import Image from "next/image";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/lib/constants/assets";

type CharacterAsset = ImageAsset & { name?: string };

interface CharacterImageProps {
  character: CharacterAsset;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  sizes?: string;
}

export function CharacterImage({
  character,
  priority = false,
  className,
  imageClassName,
  sizes = "(max-width: 640px) 60vw, (max-width: 1024px) 30vw, 280px",
}: CharacterImageProps) {
  return (
    <div className={cn("relative w-full", className)} style={{ aspectRatio: `${character.width} / ${character.height}` }}>
      <Image
        src={character.src}
        alt={character.alt}
        fill
        priority={priority}
        sizes={sizes}
        className={cn("object-contain", imageClassName)}
      />
    </div>
  );
}
