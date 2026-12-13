import { giftResponseSchema } from "@/lib/validations/gift-response";
import type { GiftResponse } from "@/lib/validations/gift-response";

export const mockCourtResponse: GiftResponse = giftResponseSchema.parse({
  requestId: "mock-request-001",
  generatedAt: "2026-12-13T18:04:11.482Z",
  gifts: [
    {
      id: "gift-mechanical-keyboard",
      title: "Mechanical Keyboard",
      priceEstimate: { amount: 75, currency: "USD" },
      description:
        "A hot-swappable mechanical keyboard with tactile switches and a solid aluminum frame.",
      whyItFits:
        "Matches Hamza's interest in Tech and gives him a precise, satisfying typing setup.",
      elfScores: { oliver: 8, rosie: 5, ziggy: 7 },
    },
    {
      id: "gift-arduino-starter-kit",
      title: "Arduino Starter Kit",
      priceEstimate: { amount: 50, currency: "USD" },
      description:
        "A beginner-friendly Arduino kit with sensors, LEDs, and a starter project guide.",
      whyItFits:
        "Fits his interests in Electronics and DIY, and is hands-on and fun.",
      elfScores: { oliver: 9, rosie: 6, ziggy: 8 },
    },
    {
      id: "gift-portable-1tb-ssd",
      title: "Portable 1TB SSD",
      priceEstimate: { amount: 90, currency: "USD" },
      description:
        "A pocketable SSD with fast transfer speeds for his laptop and travels.",
      whyItFits:
        "Suits his Tech interest and keeps his data safe on the move.",
      elfScores: { oliver: 7, rosie: 6, ziggy: 6 },
    },
  ],
  debate: [
    {
      elf: "oliver",
      argument:
        "It is durable, under budget, and ships before Christmas. That is the whole case.",
      favoredGiftId: "gift-arduino-starter-kit",
    },
    {
      elf: "rosie",
      argument:
        "The keyboard is a satisfying, personal purchase that makes daily work feel better.",
      favoredGiftId: "gift-mechanical-keyboard",
    },
    {
      elf: "ziggy",
      argument:
        "A portable SSD you can toss in a bag? That's the surprise that sticks.",
      favoredGiftId: "gift-portable-1tb-ssd",
    },
  ],
  verdict: {
    giftId: "gift-arduino-starter-kit",
    giftTitle: "Arduino Starter Kit",
    reason:
      "It is practical, under budget, and matches his tech and DIY interests. Well argued, Oliver.",
    runnerUpId: "gift-mechanical-keyboard",
  },
  meta: {
    model: "openai/gpt-oss-20b",
    promptVersion: "1.1.0",
    latencyMs: 971,
  },
});
