import { giftRequestSchema } from "@/lib/validations/gift-request";
import { generateGiftRecommendations } from "@/lib/ai/gift-service";
import {
  ApiRouteError,
  asApiRouteError,
  errorHeaders,
  toErrorBody,
  zodDetails,
} from "@/lib/ai/errors";
import { checkRateLimit, getClientIp } from "@/lib/ai/rate-limit";

export const maxDuration = 30; // seconds (supported in Next 16 route handlers)

const MAX_BODY_BYTES = 8 * 1024; // 8 KB: brief text only, bounds prompt/cost
const RATE_LIMIT = { limit: 10, windowMs: 60_000 } as const;

function jsonResponse(body: unknown, status: number, extraHeaders?: HeadersInit): Response {
  return Response.json(body, {
    status,
    headers: {
      // Explicit UTF-8 so clients that default to Latin-1 (e.g. PowerShell 5.1
      // without a charset) decode curly quotes/em dashes correctly.
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

function logApiError(error: ApiRouteError, meta: { requestId: string; latencyMs: number }) {
  // Redacted structured log: no prompts, no PII, no keys, no stack traces.
  console.error(
    JSON.stringify({
      event: "api.gifts.error",
      requestId: meta.requestId,
      code: error.code,
      status: error.status,
      latencyMs: meta.latencyMs,
    }),
  );
}

function contentLengthTooLarge(request: Request): boolean {
  const raw = request.headers.get("content-length");
  if (!raw) return false;
  const n = Number(raw);
  return Number.isFinite(n) && n > MAX_BODY_BYTES;
}

async function readJsonBody(request: Request): Promise<unknown> {
  if (contentLengthTooLarge(request)) {
    throw new ApiRouteError({
      status: 413,
      code: "INVALID_INPUT",
      message: "Request is too large.",
    });
  }

  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
  if (!contentType.includes("application/json")) {
    throw new ApiRouteError({
      status: 415,
      code: "INVALID_INPUT",
      message: "Content-Type must be application/json.",
    });
  }

  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) {
    throw new ApiRouteError({
      status: 413,
      code: "INVALID_INPUT",
      message: "Request is too large.",
    });
  }
  if (text.trim().length === 0) {
    throw new ApiRouteError({
      status: 400,
      code: "INVALID_JSON",
      message: "Request body is required.",
    });
  }

  try {
    return JSON.parse(text) as unknown;
  } catch (error) {
    throw new ApiRouteError({
      status: 400,
      code: "INVALID_JSON",
      message: "Request body must be valid JSON.",
      cause: error,
    });
  }
}

export async function POST(request: Request): Promise<Response> {
  const started = Date.now();
  const requestId = crypto.randomUUID();

  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit({
      key: `gifts:${ip}`,
      limit: RATE_LIMIT.limit,
      windowMs: RATE_LIMIT.windowMs,
    });
    if (!limit.ok) {
      throw new ApiRouteError({
        status: 429,
        code: "RATE_LIMITED",
        message: "Too many requests. Please wait a moment and try again.",
        retryAfterSeconds: limit.retryAfterSeconds,
      });
    }

    const body = await readJsonBody(request);
    const parsed = giftRequestSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiRouteError({
        status: 400,
        code: "INVALID_INPUT",
        message: "A couple of details need fixing.",
        details: zodDetails(parsed.error.issues),
      });
    }

    const result = await generateGiftRecommendations(parsed.data);
    return jsonResponse(result.payload, result.status);
  } catch (error) {
    const apiError = asApiRouteError(error);
    // Never leak internal causes; log only redacted metadata.
    logApiError(apiError, { requestId, latencyMs: Date.now() - started });
    return jsonResponse(toErrorBody(apiError), apiError.status, errorHeaders(apiError));
  }
}
