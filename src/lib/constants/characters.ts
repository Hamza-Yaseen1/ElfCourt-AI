import type { ElfCharacter, SantaCharacter } from "@/types/app";

export const ELF_CHARACTERS = {
  oliver: {
    id: "oliver",
    name: "Oliver",
    role: "Practical Elf",
    title: "The Practical Elf",
    voice: "Precise, dry, and focused on value.",
    priorities: ["Usefulness", "Durability", "Budget fit", "On-time delivery"],
    signatureLine: "Let''s look at the return on this investment.",
    colorToken: "oliver",
    secondaryColorToken: "slate-500",
  },
  rosie: {
    id: "rosie",
    name: "Rosie",
    role: "Sentimental Elf",
    title: "The Sentimental Elf",
    voice: "Warm, heartfelt, and memory-focused.",
    priorities: ["Emotional fit", "Personal meaning", "Keepsake value", "Presentation"],
    signatureLine: "The best gift is a memory wearing a bow.",
    colorToken: "rosie",
    secondaryColorToken: "holly-600",
  },
  ziggy: {
    id: "ziggy",
    name: "Ziggy",
    role: "Chaotic Elf",
    title: "The Chaotic Elf",
    voice: "Loud, surprising, and delightfully unpredictable.",
    priorities: ["Surprise", "Novelty", "A great story", "Bold delight"],
    signatureLine: "Hear me out: what if it exploded? Festively.",
    colorToken: "ziggy",
    secondaryColorToken: "violet-500",
  },
} as const satisfies Record<"oliver" | "rosie" | "ziggy", ElfCharacter>;

export const ELF_ORDER = ["oliver", "rosie", "ziggy"] as const;

export const SANTA_CHARACTER = {
  id: "santa",
  name: "Santa",
  role: "The Judge",
  title: "Santa, The Judge",
  voice: "Warm authority. Brief and final.",
  signatureLine: "Ho ho ho. Here''s my ruling.",
  colorToken: "santa",
  secondaryColorToken: "gold-500",
} as const satisfies SantaCharacter;
