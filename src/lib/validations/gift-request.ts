import { z } from "zod";

export const currencySchema = z.enum(["USD", "EUR", "GBP", "PKR"]);
export type Currency = z.infer<typeof currencySchema>;

export const budgetRangeSchema = z
  .object({
    min: z.number().int().nonnegative().max(100_000),
    max: z.number().int().positive().max(100_000),
    currency: currencySchema.default("USD"),
  })
  .refine((value) => value.min <= value.max, {
    message: "Minimum budget must not exceed the maximum",
    path: ["min"],
  });

export type BudgetRange = z.infer<typeof budgetRangeSchema>;

export const giftRequestSchema = z
  .object({
    recipientName: z.string().trim().min(1, "Tell us the recipient's name").max(60),
    relationship: z.string().trim().max(40).optional(),
    interests: z
      .array(z.string().trim().min(1).max(40))
      .min(1, "Add at least one interest")
      .max(8, "Up to 8 interests"),
    budget: budgetRangeSchema,
    notes: z.string().trim().max(500).optional(),
  })
  .strict();

export type GiftRequest = z.infer<typeof giftRequestSchema>;
export type RecipientDetails = Pick<
  GiftRequest,
  "recipientName" | "relationship" | "interests" | "notes"
>;
export type GiftFinderFormData = GiftRequest;
