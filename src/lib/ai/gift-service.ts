import { ApiRouteError } from "@/lib/ai/errors";
import { createJsonCompletion, getGroqModel, type GroqChatMessage } from "@/lib/ai/groq-client";
import { buildCorrectionPrompt, buildGiftPrompts, PROMPT_VERSION } from "@/lib/ai/prompts";
import { giftRequestSchema, type GiftRequest } from "@/lib/validations/gift-request";
import {
  aiCourtSchema,
  giftResponseSchema,
  type AiCourtResult,
  type GiftResponse,
  type GiftResponseMeta,
} from "@/lib/validations/gift-response";

export type GenerateGiftsResult = {
  payload: GiftResponse;
  status: 200;
};

function pickRunnerUp(ai: AiCourtResult): string {
  const winner = ai.santa.giftId;
  const ranked = [...ai.gifts].sort((a, b) => {
    const score = (g: typeof a) => g.elfScores.oliver + g.elfScores.rosie + g.elfScores.ziggy;
    return score(b) - score(a);
  });
  const runner = ranked.find((g) => g.id !== winner) ?? ranked[0];
  return runner.id;
}

function collectBudgetIssues(ai: AiCourtResult, request: GiftRequest): string[] {
  const issues: string[] = [];
  for (const gift of ai.gifts) {
    if (gift.priceEstimate.currency !== request.budget.currency) {
      issues.push(`${gift.id} currency must be ${request.budget.currency}.`);
    }
    if (gift.priceEstimate.amount < request.budget.min) {
      issues.push(`${gift.id} price ${gift.priceEstimate.amount} is below minimum ${request.budget.min}.`);
    }
    if (gift.priceEstimate.amount > request.budget.max) {
      issues.push(`${gift.id} price ${gift.priceEstimate.amount} is above maximum ${request.budget.max}.`);
    }
  }
  return issues;
}

export function composeGiftResponse(args: {
  ai: AiCourtResult;
  request: GiftRequest;
  requestId: string;
  generatedAt: string;
  meta: GiftResponseMeta;
}): GiftResponse {
  const { ai, request } = args;
  const winner = ai.gifts.find((g) => g.id === ai.santa.giftId);
  if (!winner) {
    throw new ApiRouteError({
      status: 502,
      code: "INVALID_MODEL_OUTPUT",
      message: "The gift court returned an inconsistent verdict. Please try again.",
    });
  }

  const budgetIssues = collectBudgetIssues(ai, request);
  if (budgetIssues.length > 0) {
    throw new ApiRouteError({
      status: 502,
      code: "INVALID_MODEL_OUTPUT",
      message: "The gift court returned recommendations outside the requested budget.",
      details: budgetIssues.slice(0, 3).map((message) => ({ path: "gifts", message })),
    });
  }

  const candidate: GiftResponse = {
    requestId: args.requestId,
    generatedAt: args.generatedAt,
    gifts: ai.gifts,
    debate: ai.debate,
    verdict: {
      giftId: ai.santa.giftId,
      giftTitle: winner.title,
      reason: ai.santa.reason,
      runnerUpId: pickRunnerUp(ai),
    },
    meta: args.meta,
  };

  const parsed = giftResponseSchema.safeParse(candidate);
  if (!parsed.success) {
    throw new ApiRouteError({
      status: 502,
      code: "INVALID_MODEL_OUTPUT",
      message: "The gift court returned an invalid response. Please try again.",
      cause: parsed.error,
    });
  }
  return parsed.data;
}

export function parseAiCourtOutput(content: string): AiCourtResult {
  let json: unknown;
  try {
    json = JSON.parse(content);
  } catch (error) {
    throw new ApiRouteError({
      status: 502,
      code: "INVALID_MODEL_OUTPUT",
      message: "The gift court returned an unreadable response. Please try again.",
      cause: error,
    });
  }
  const parsed = aiCourtSchema.safeParse(json);
  if (!parsed.success) {
    const issues = parsed.error.issues.slice(0, 8).map((i) => {
      const path = i.path.map(String).join(".") || "response";
      return `${path}: ${i.message}`;
    });
    throw new ApiRouteError({
      status: 502,
      code: "INVALID_MODEL_OUTPUT",
      message: "The gift court returned an invalid response. Please try again.",
      details: issues.map((message) => ({ path: "ai", message })),
      cause: parsed.error,
    });
  }
  return parsed.data;
}

function validationFeedback(error: unknown): string[] {
  if (error instanceof ApiRouteError && error.details && error.details.length > 0) {
    return error.details.map((d) => d.message);
  }
  if (error instanceof ApiRouteError) return [error.message];
  return ["Response did not match the required JSON schema."];
}

async function runGeneration(messages: GroqChatMessage[]): Promise<{ ai: AiCourtResult; model: string; totalTokens: number | null }> {
  const completion = await createJsonCompletion({
    messages,
    temperature: 0.7,
    maxCompletionTokens: 1800,
  });
  return { ai: parseAiCourtOutput(completion.content), model: completion.model, totalTokens: completion.totalTokens };
}

/**
 * Full generation flow (Step 15). Validates input, calls Groq with JSON mode,
 * performs deterministic budget/consistency checks, and retries ONCE only when
 * the model output is invalid.
 */
export async function generateGiftRecommendations(input: GiftRequest): Promise<GenerateGiftsResult> {
  const request = giftRequestSchema.parse(input); // defense-in-depth (route validates too)
  const started = Date.now();
  const requestId = crypto.randomUUID();
  const generatedAt = new Date().toISOString();
  let model = getGroqModel();
  const { system, user } = buildGiftPrompts(request);

  const baseMessages: GroqChatMessage[] = [
    { role: "system", content: system },
    { role: "user", content: user },
  ];

  let ai: AiCourtResult;
  try {
    const first = await runGeneration(baseMessages);
    ai = first.ai;
    model = first.model || model;
    // Deterministic checks happen inside compose; run them here to allow one corrective retry.
    composeGiftResponse({
      ai,
      request,
      requestId,
      generatedAt,
      meta: { model, promptVersion: PROMPT_VERSION, latencyMs: Date.now() - started },
    });
  } catch (error) {
    // Retry ONCE only for invalid model output (parse/schema/budget/consistency).
    if (error instanceof ApiRouteError && error.code === "INVALID_MODEL_OUTPUT") {
      const correction: GroqChatMessage = {
        role: "user",
        content: buildCorrectionPrompt(validationFeedback(error)),
      };
      const second = await runGeneration([...baseMessages, { role: "assistant", content: "(previous invalid JSON omitted)" }, correction]);
      ai = second.ai;
      model = second.model || model;
    } else {
      throw error;
    }
  }

  const payload = composeGiftResponse({
    ai,
    request,
    requestId,
    generatedAt,
    meta: { model, promptVersion: PROMPT_VERSION, latencyMs: Date.now() - started },
  });
  return { payload, status: 200 };
}
