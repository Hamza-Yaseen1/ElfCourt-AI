import Image from "next/image";
import { cn } from "@/lib/utils";
import type { DecorativeAsset } from "@/lib/constants/assets";

interface DecorativeImageProps {
  asset: DecorativeAsset;
  className?: string;
  imageClassName?: string;
  sizes?: string;
}

export function DecorativeImage({
  asset,
  className,
  imageClassName,
  sizes = "128px",
}: DecorativeImageProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("relative select-none", className)}
      style={{ aspectRatio: `${asset.width} / ${asset.height}` }}
    >
      <Image
        src={asset.src}
        alt=""
        fill
        sizes={sizes}
        className={cn("object-contain", imageClassName)}
      />
    </div>
  );
}
