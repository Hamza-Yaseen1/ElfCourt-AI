import type { ElfCharacter, SantaCharacter } from "@/types/app";
import { CHARACTER_ASSETS } from "@/lib/constants/assets";

export const ELF_CHARACTERS = {
  oliver: {
    id: "oliver",
    name: CHARACTER_ASSETS.oliver.name,
    role: "Practical Elf",
    title: "The Practical Elf",
    voice: "Precise, dry, and focused on value.",
    priorities: ["Usefulness", "Durability", "Budget fit", "On-time delivery"],
    signatureLine: "Let's look at the return on this investment.",
    colorToken: "oliver",
    secondaryColorToken: "slate-500",
    image: CHARACTER_ASSETS.oliver,
  },
  rosie: {
    id: "rosie",
    name: CHARACTER_ASSETS.rosie.name,
    role: "Sentimental Elf",
    title: "The Sentimental Elf",
    voice: "Warm, heartfelt, and memory-focused.",
    priorities: ["Emotional fit", "Personal meaning", "Keepsake value", "Presentation"],
    signatureLine: "The best gift is a memory wearing a bow.",
    colorToken: "rosie",
    secondaryColorToken: "holly-600",
    image: CHARACTER_ASSETS.rosie,
  },
  ziggy: {
    id: "ziggy",
    name: CHARACTER_ASSETS.ziggy.name,
    role: "Chaotic Elf",
    title: "The Chaotic Elf",
    voice: "Loud, surprising, and delightfully unpredictable.",
    priorities: ["Surprise", "Novelty", "A great story", "Bold delight"],
    signatureLine: "Hear me out: what if it exploded? Festively.",
    colorToken: "ziggy",
    secondaryColorToken: "violet-500",
    image: CHARACTER_ASSETS.ziggy,
  },
} as const satisfies Record<"oliver" | "rosie" | "ziggy", ElfCharacter>;

export const ELF_ORDER = ["oliver", "rosie", "ziggy"] as const;

export const SANTA_CHARACTER = {
  id: "santa",
  name: CHARACTER_ASSETS.santa.name,
  role: "The Judge",
  title: "Santa, The Judge",
  voice: "Warm authority. Brief and final.",
  signatureLine: "Ho ho ho. Here's my ruling.",
  colorToken: "santa",
  secondaryColorToken: "gold-500",
  image: CHARACTER_ASSETS.santa,
} as const satisfies SantaCharacter;
