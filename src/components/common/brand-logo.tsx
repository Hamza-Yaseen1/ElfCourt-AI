import Image from "next/image";
import { cn } from "@/lib/utils";
import { BRAND_ASSETS } from "@/lib/constants/assets";

interface BrandLogoProps {
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  sizes?: string;
}

export function BrandLogo({
  className,
  imageClassName,
  priority = false,
  sizes = "(max-width: 640px) 96px, 128px",
}: BrandLogoProps) {
  const logo = BRAND_ASSETS.logo;
  return (
    <div className={cn("relative w-24 sm:w-32", className)} style={{ aspectRatio: `${logo.width} / ${logo.height}` }}>
      <Image
        src={logo.src}
        alt={logo.alt}
        fill
        priority={priority}
        sizes={sizes}
        className={cn("object-contain", imageClassName)}
      />
    </div>
  );
}
