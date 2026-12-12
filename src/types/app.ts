import type { ImageAsset } from "@/lib/constants/assets";

export type ApplicationStep = "idle" | "submitting" | "debating" | "verdict" | "error";

export interface ElfCharacter {
  id: "oliver" | "rosie" | "ziggy";
  name: string;
  role: string;
  title: string;
  voice: string;
  priorities: string[];
  signatureLine: string;
  colorToken: string;
  secondaryColorToken: string;
  image: ImageAsset & { id: "oliver" | "rosie" | "ziggy"; name: string };
}

export interface SantaCharacter {
  id: "santa";
  name: string;
  role: string;
  title: string;
  voice: string;
  signatureLine: string;
  colorToken: string;
  secondaryColorToken: string;
  image: ImageAsset & { id: "santa"; name: string };
}
