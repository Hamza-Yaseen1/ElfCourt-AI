import { z } from "zod";
import { currencySchema } from "@/lib/validations/gift-request";

export const elfIdSchema = z.enum(["oliver", "rosie", "ziggy"]);
export type ElfId = z.infer<typeof elfIdSchema>;

export const elfScoresSchema = z.object({
  oliver: z.number().int().min(0).max(10),
  rosie: z.number().int().min(0).max(10),
  ziggy: z.number().int().min(0).max(10),
});
export type ElfScores = z.infer<typeof elfScoresSchema>;

export const giftSchema = z
  .object({
    id: z.string().regex(/^gift-[a-z0-9-]+$/),
    title: z.string().trim().min(1).max(120),
    priceEstimate: z.object({
      amount: z.number().nonnegative().max(100_000),
      currency: currencySchema,
    }),
    description: z.string().trim().min(1).max(280),
    whyItFits: z.string().trim().min(1).max(280),
    elfScores: elfScoresSchema,
  })
  .strict();

export type Gift = z.infer<typeof giftSchema>;
export type GiftRecommendation = Gift;

export const debateTurnSchema = z
  .object({
    elf: elfIdSchema,
    argument: z.string().trim().min(1).max(500),
    favoredGiftId: z.string().min(1),
  })
  .strict();

export type DebateTurn = z.infer<typeof debateTurnSchema>;
export type ElfArgument = DebateTurn;

export const santaDecisionSchema = z
  .object({
    giftId: z.string().min(1),
    reason: z.string().trim().min(1).max(500),
  })
  .strict();

export type SantaDecision = z.infer<typeof santaDecisionSchema>;

export const aiCourtSchema = z
  .object({
    gifts: z.array(giftSchema).min(3).max(5),
    debate: z.array(debateTurnSchema).length(3),
    santa: santaDecisionSchema,
  })
  .strict()
  .superRefine((value, ctx) => {
    const giftIds = new Set(value.gifts.map((gift) => gift.id));
    if (giftIds.size !== value.gifts.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Gift ids must be unique",
        path: ["gifts"],
      });
    }

    const debateElves = new Set(value.debate.map((turn) => turn.elf));
    if (debateElves.size !== value.debate.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Each elf must speak exactly once",
        path: ["debate"],
      });
    }

    for (const [index, turn] of value.debate.entries()) {
      if (!giftIds.has(turn.favoredGiftId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "favoredGiftId must match an existing gift",
          path: ["debate", index, "favoredGiftId"],
        });
      }
    }

    if (!giftIds.has(value.santa.giftId)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Santa giftId must match an existing gift",
        path: ["santa", "giftId"],
      });
    }
  });

export type AiCourtResult = z.infer<typeof aiCourtSchema>;

export const verdictSchema = z
  .object({
    giftId: z.string().min(1),
    giftTitle: z.string().trim().min(1).max(120),
    reason: z.string().trim().min(1).max(500),
    runnerUpId: z.string().min(1),
  })
  .strict();

export type Verdict = z.infer<typeof verdictSchema>;
export type SantaVerdict = Verdict;

export const giftResponseMetaSchema = z
  .object({
    model: z.string().min(1),
    promptVersion: z.string().min(1),
    latencyMs: z.number().int().nonnegative(),
  })
  .strict();

export type GiftResponseMeta = z.infer<typeof giftResponseMetaSchema>;

export const giftResponseSchema = z
  .object({
    requestId: z.string().min(1),
    generatedAt: z.string().datetime(),
    gifts: z.array(giftSchema).min(3).max(5),
    debate: z.array(debateTurnSchema).length(3),
    verdict: verdictSchema,
    meta: giftResponseMetaSchema,
  })
  .strict();

export type GiftResponse = z.infer<typeof giftResponseSchema>;
export type GiftFinderResponse = GiftResponse;
