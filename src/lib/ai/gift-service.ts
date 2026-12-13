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

/** Injectable completion function so tests can mock the provider without network calls. */
export type CompletionFn = typeof createJsonCompletion;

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

function collectDebateIssues(ai: AiCourtResult): string[] {
  if (ai.gifts.length < 3) return [];
  const issues: string[] = [];
  const advocated = new Map<string, string>();
  for (const turn of ai.debate) {
    const previousElf = advocated.get(turn.favoredGiftId);
    if (previousElf) {
      issues.push(
        `${previousElf} and ${turn.elf} both advocated ${turn.favoredGiftId}; each elf must defend a different gift.`,
      );
    } else {
      advocated.set(turn.favoredGiftId, turn.elf);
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

  const debateIssues = collectDebateIssues(ai);
  if (debateIssues.length > 0) {
    throw new ApiRouteError({
      status: 502,
      code: "INVALID_MODEL_OUTPUT",
      message: "The elves must each defend a different gift.",
      details: debateIssues.slice(0, 3).map((message) => ({ path: "debate", message })),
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

type Speaker = "oliver" | "rosie" | "ziggy" | "santa";

/**
 * Removes a redundant leading speaker label that matches the speaker themselves,
 * e.g. "Rosie: Oliver, a keyboard is fine." -> "Oliver, a keyboard is fine."
 * References to OTHER characters are preserved (only the speaker's own name is stripped).
 */
export function stripOwnSpeakerPrefix(text: string, speaker: Speaker): string {
  const match = text.match(/^([A-Za-z]+)\s*:\s*/);
  if (!match || match[1].toLowerCase() !== speaker) return text;
  const rest = text.slice(match[0].length).trim();
  return rest.length > 0 ? rest : text;
}

/** Deterministic dialogue cleanup, then re-validation with the existing schema. */
export function normalizeAiCourtOutput(ai: AiCourtResult): AiCourtResult {
  const normalized: AiCourtResult = {
    ...ai,
    debate: ai.debate.map((turn) => ({
      ...turn,
      argument: stripOwnSpeakerPrefix(turn.argument, turn.elf),
    })),
    santa: { ...ai.santa, reason: stripOwnSpeakerPrefix(ai.santa.reason, "santa") },
  };
  const parsed = aiCourtSchema.safeParse(normalized);
  // Normalization only shortens strings; on the unexpected failure path keep the
  // already-valid original rather than returning unvalidated data.
  return parsed.success ? parsed.data : ai;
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
  return normalizeAiCourtOutput(parsed.data);
}

function validationFeedback(error: unknown): string[] {
  if (error instanceof ApiRouteError && error.details && error.details.length > 0) {
    return error.details.map((d) => d.message);
  }
  if (error instanceof ApiRouteError) return [error.message];
  return ["Response did not match the required JSON schema."];
}

async function runGeneration(
  messages: GroqChatMessage[],
  complete: CompletionFn,
): Promise<{ ai: AiCourtResult; model: string; totalTokens: number | null }> {
  const completion = await complete({
    messages,
    temperature: 0.7,
    maxCompletionTokens: 1800,
  });
  return { ai: parseAiCourtOutput(completion.content), model: completion.model, totalTokens: completion.totalTokens };
}

/** Development-only diagnostics: safe metadata only (no prompts, PII, keys, or raw errors). */
function logAttemptFailure(args: { attempt: number; durationMs: number; error: unknown }): void {
  if (process.env.NODE_ENV !== "development") return;
  const error = args.error;
  const code = error instanceof ApiRouteError ? error.code : "INTERNAL_ERROR";
  const status = error instanceof ApiRouteError ? error.status : undefined;
  const issuePaths =
    error instanceof ApiRouteError && error.details
      ? [...new Set(error.details.map((detail) => detail.path))].slice(0, 8)
      : [];
  console.error(
    JSON.stringify({
      event: "ai.generation.attempt_failed",
      attempt: args.attempt,
      durationMs: args.durationMs,
      code,
      status: status ?? null,
      issuePaths,
    }),
  );
}

/**
 * Full generation flow (Step 15). Validates input, calls Groq with JSON mode,
 * performs deterministic budget/consistency checks, and retries ONCE only when
 * the model output is invalid.
 */
export async function generateGiftRecommendations(input: GiftRequest): Promise<GenerateGiftsResult> {
  return generateGiftRecommendationsWithCompletion(input, createJsonCompletion);
}

/** Same flow with an injectable completion function (used by automated tests). */
export async function generateGiftRecommendationsWithCompletion(
  input: GiftRequest,
  complete: CompletionFn,
): Promise<GenerateGiftsResult> {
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

  let attempt = 0;
  const runAttempt = async (messages: GroqChatMessage[]) => {
    attempt += 1;
    const attemptStarted = Date.now();
    try {
      return await runGeneration(messages, complete);
    } catch (error) {
      logAttemptFailure({ attempt, durationMs: Date.now() - attemptStarted, error });
      throw error;
    }
  };

  let ai: AiCourtResult;
  try {
    const first = await runAttempt(baseMessages);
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
      const second = await runAttempt([
        ...baseMessages,
        { role: "assistant", content: "(previous invalid JSON omitted)" },
        correction,
      ]);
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
