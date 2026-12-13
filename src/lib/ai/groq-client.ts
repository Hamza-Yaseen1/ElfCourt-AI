import Groq from "groq-sdk";
import { GROQ_CONFIG } from "@/lib/constants/app";
import { ApiRouteError } from "@/lib/ai/errors";

export type GroqChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

const DEFAULT_TIMEOUT_MS = 25_000;
const DEFAULT_MAX_RETRIES = 0; // application handles one corrective retry

let cachedClient: Groq | null = null;
let cachedKey: string | null = null;

function getApiKey(): string {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) {
    throw new ApiRouteError({
      status: 503,
      code: "CONFIG_ERROR",
      message: "Gift recommendations are temporarily unavailable. Please try again later.",
      expose: true,
    });
  }
  return key;
}

export function getGroqModel(): string {
  const configured = process.env.GROQ_MODEL?.trim();
  return configured && configured.length > 0 ? configured : GROQ_CONFIG.defaultModel;
}

export function getGroqClient(): Groq {
  const key = getApiKey();
  if (cachedClient && cachedKey === key) return cachedClient;
  cachedClient = new Groq({
    apiKey: key,
    timeout: DEFAULT_TIMEOUT_MS,
    maxRetries: DEFAULT_MAX_RETRIES,
  });
  cachedKey = key;
  return cachedClient;
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof Error && error.name === "AbortError") ||
    (typeof error === "object" &&
      error !== null &&
      "name" in error &&
      (error as { name?: string }).name === "AbortError")
  );
}

function statusOf(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const s = (error as { status?: unknown }).status;
  return typeof s === "number" ? s : undefined;
}

/** Reads the provider's error code from the SDK error body (e.g. json_validate_failed). */
function providerErrorCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const body = (error as { error?: unknown }).error;
  if (typeof body !== "object" || body === null) return undefined;
  const inner = (body as { error?: unknown }).error;
  if (typeof inner !== "object" || inner === null) return undefined;
  const code = (inner as { code?: unknown }).code;
  return typeof code === "string" ? code : undefined;
}

export function mapGroqError(error: unknown): ApiRouteError {
  if (error instanceof ApiRouteError) return error;
  if (isAbortError(error)) {
    return new ApiRouteError({
      status: 504,
      code: "UPSTREAM_TIMEOUT",
      message: "The gift court took too long to respond. Please try again.",
      cause: error,
    });
  }

  const status = statusOf(error);
  if (status === 401 || status === 403) {
    return new ApiRouteError({
      status: 503,
      code: "CONFIG_ERROR",
      message: "Gift recommendations are temporarily unavailable. Please try again later.",
      expose: true,
      cause: error,
    });
  }
  if (status === 429) {
    return new ApiRouteError({
      status: 429,
      code: "RATE_LIMITED",
      message: "The gift court is busy right now. Please wait a moment and try again.",
      retryAfterSeconds: 30,
      cause: error,
    });
  }
  // Groq returns 400 when JSON mode output fails validation (json_validate_failed)
  // or generation fails. That is invalid model output - retryable once - not an outage.
  const providerCode = providerErrorCode(error);
  if (status === 400 && (providerCode === "json_validate_failed" || providerCode === "failed_generation")) {
    return new ApiRouteError({
      status: 502,
      code: "INVALID_MODEL_OUTPUT",
      message: "The gift court returned an invalid response. Please try again.",
      cause: error,
    });
  }
  if (status !== undefined && status >= 400 && status < 500) {
    return new ApiRouteError({
      status: 502,
      code: "UPSTREAM_ERROR",
      message: "The gift court could not complete your request. Please try again.",
      cause: error,
    });
  }
  return new ApiRouteError({
    status: 502,
    code: "UPSTREAM_ERROR",
    message: "The gift court could not complete your request. Please try again.",
    cause: error,
  });
}

export type CompletionResult = {
  content: string;
  model: string;
  totalTokens: number | null;
};

export async function createJsonCompletion(args: {
  messages: GroqChatMessage[];
  timeoutMs?: number;
  maxCompletionTokens?: number;
  temperature?: number;
}): Promise<CompletionResult> {
  const client = getGroqClient();
  const model = getGroqModel();
  const controller = new AbortController();
  const timeoutMs = args.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const completion = await client.chat.completions.create(
      {
        model,
        temperature: args.temperature ?? 0.7,
        max_completion_tokens: args.maxCompletionTokens ?? 1800,
        reasoning_effort: "low",
        response_format: { type: "json_object" },
        messages: args.messages,
      },
      { signal: controller.signal },
    );

    const content = completion.choices[0]?.message?.content;
    if (typeof content !== "string" || content.trim().length === 0) {
      throw new ApiRouteError({
        status: 502,
        code: "INVALID_MODEL_OUTPUT",
        message: "The gift court returned an incomplete answer. Please try again.",
      });
    }
    return {
      content,
      model: completion.model || model,
      totalTokens: completion.usage?.total_tokens ?? null,
    };
  } catch (error) {
    throw mapGroqError(error);
  } finally {
    clearTimeout(timer);
  }
}
