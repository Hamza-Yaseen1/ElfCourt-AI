export type CharacterId = "santa" | "oliver" | "rosie" | "ziggy";

export interface ImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface DecorativeAsset {
  src: string;
  alt: "";
  width: number;
  height: number;
}

export const CHARACTER_ASSETS = {
  santa: {
    id: "santa",
    name: "Santa",
    src: "/characters/santa.webp",
    alt: "Santa Claus standing with a warm smile and a red suit.",
    width: 645,
    height: 643,
  },
  oliver: {
    id: "oliver",
    name: "Oliver",
    src: "/characters/oliver.webp",
    alt: "Oliver the practical elf holding a checklist, dressed in green.",
    width: 645,
    height: 643,
  },
  rosie: {
    id: "rosie",
    name: "Rosie",
    src: "/characters/rosie.webp",
    alt: "Rosie the sentimental elf holding a heart-shaped gift.",
    width: 645,
    height: 643,
  },
  ziggy: {
    id: "ziggy",
    name: "Ziggy",
    src: "/characters/ziggy.webp",
    alt: "Ziggy the chaotic elf with a mischievous grin and festive outfit.",
    width: 645,
    height: 643,
  },
} as const satisfies Record<CharacterId, ImageAsset & { id: CharacterId; name: string }>;

export const CHARACTER_IDS = ["santa", "oliver", "rosie", "ziggy"] as const;

export const BRAND_ASSETS = {
  logo: {
    src: "/images/logo.webp",
    alt: "ElfCourt AI logo: a gift box with a judge's gavel.",
    width: 645,
    height: 645,
  },
  giftBox: {
    src: "/images/gift-box.webp",
    alt: "A wrapped Christmas gift box.",
    width: 645,
    height: 640,
  },
} as const satisfies Record<string, ImageAsset>;

export const DECORATIVE_ASSETS = {
  bells: {
    src: "/decorations/bells.webp",
    alt: "",
    width: 645,
    height: 645,
  },
  snowflake: {
    src: "/decorations/snowflake.webp",
    alt: "",
    width: 645,
    height: 645,
  },
} as const satisfies Record<string, DecorativeAsset>;

export const BACKGROUND_ASSETS = {
  winterCourt: {
    src: "/images/winter-background.webp",
    alt: "Snowy winter night landscape with pine trees and a cozy cabin.",
    width: 1672,
    height: 941,
  },
  courtroomBackground: {
    src: "/images/courtroom-background.webp",
    alt: "Vintage Christmas courtroom: green wall, wooden judge bench, three elves on stage, Christmas trees and lanterns.",
    width: 1672,
    height: 941,
  },
} as const satisfies Record<string, ImageAsset>;
