import Image from "next/image";
import { BACKGROUND_ASSETS, DECORATIVE_ASSETS } from "@/lib/constants/assets";
import { DecorativeImage } from "@/components/common";

export function CourtroomBackground() {
  return (
    <>
      <div aria-hidden className="absolute inset-0 z-0">
        <Image
          src={BACKGROUND_ASSETS.courtroomBackground.src}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
        <DecorativeImage
          asset={DECORATIVE_ASSETS.bells}
          className="absolute top-6 left-4 w-16 opacity-60 sm:w-24"
          sizes="64px"
        />
        <DecorativeImage
          asset={DECORATIVE_ASSETS.snowflake}
          className="absolute top-10 right-6 w-14 opacity-50 sm:w-20"
          sizes="56px"
        />
      </div>
    </>
  );
}
