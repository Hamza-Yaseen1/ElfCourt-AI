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
}
