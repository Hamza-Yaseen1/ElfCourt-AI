import type { ApiErrorDetail } from "@/types/api";
import { giftRequestSchema, type GiftRequest } from "@/lib/validations/gift-request";
import { giftResponseSchema, type GiftResponse } from "@/lib/validations/gift-response";
import {
  fallbackCodeForStatus,
  GiftApiError,
  isApiErrorCode,
  type GiftApiErrorCode,
} from "@/services/gift-api-error";

export const GIFTS_ENDPOINT = "/api/gifts";

/**
 * The backend route allows 30 s (`maxDuration`) and may make one corrective
 * retry, so the client waits a little longer than the server's execution window
 * before giving up. The client itself never retries.
 */
export const DEFAULT_REQUEST_TIMEOUT_MS = 35_000;

export interface GiftRequestOptions {
  /** External cancellation (navigation, user cancel, unmount). */
  signal?: AbortSignal;
  /** Override the request timeout (tests / advanced callers). */
  timeoutMs?: number;
}

export interface GiftFinderClient {
  submitGiftRequest(request: GiftRequest, options?: GiftRequestOptions): Promise<GiftResponse>;
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

function parseRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) return Math.ceil(seconds);
  const date = Date.parse(value);
  if (!Number.isNaN(date)) return Math.max(0, Math.ceil((date - Date.now()) / 1000));
  return undefined;
}

function parseDetails(value: unknown): ApiErrorDetail[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const details: ApiErrorDetail[] = [];
  for (const item of value.slice(0, 8)) {
    if (typeof item !== "object" || item === null) continue;
    const { path, message } = item as { path?: unknown; message?: unknown };
    if (typeof path === "string" && typeof message === "string") {
      details.push({ path, message });
    }
  }
  return details.length > 0 ? details : undefined;
}

function parseErrorEnvelope(json: unknown): { code?: GiftApiErrorCode; details?: ApiErrorDetail[] } {
  if (typeof json !== "object" || json === null) return {};
  const error = (json as { error?: unknown }).error;
  if (typeof error !== "object" || error === null) return {};
  const record = error as { code?: unknown; details?: unknown };
  return {
    code: isApiErrorCode(record.code) ? record.code : undefined,
    details: parseDetails(record.details),
  };
}

function requestDetails(request: GiftRequest): ApiErrorDetail[] | undefined {
  const parsed = giftRequestSchema.safeParse(request);
  if (parsed.success) return undefined;
  return parsed.error.issues.slice(0, 8).map((issue) => ({
    path: issue.path.map(String).join(".") || "body",
    message: issue.message,
  }));
}

export const giftFinderClient: GiftFinderClient = {
  async submitGiftRequest(request, options = {}) {
    const invalidDetails = requestDetails(request);
    if (invalidDetails) {
      throw new GiftApiError({ code: "INVALID_INPUT", details: invalidDetails });
    }

    const { signal, timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS } = options;
    if (signal?.aborted) {
      throw new GiftApiError({ code: "REQUEST_CANCELLED" });
    }

    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
    const onExternalAbort = () => controller.abort();
    signal?.addEventListener("abort", onExternalAbort, { once: true });

    try {
      const response = await fetch(GIFTS_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(request),
        signal: controller.signal,
        cache: "no-store",
      });

      const text = await response.text();
      let json: unknown;
      let hasJson = false;
      if (text.trim().length > 0) {
        try {
          json = JSON.parse(text) as unknown;
          hasJson = true;
        } catch {
          hasJson = false;
        }
      }

      if (!response.ok) {
        const envelope = hasJson ? parseErrorEnvelope(json) : {};
        throw new GiftApiError({
          code: envelope.code ?? fallbackCodeForStatus(response.status),
          status: response.status,
          details: envelope.details,
          retryAfterSeconds: parseRetryAfter(response.headers.get("Retry-After")),
        });
      }

      if (!hasJson) {
        throw new GiftApiError({ code: "INVALID_RESPONSE", status: response.status });
      }

      const parsed = giftResponseSchema.safeParse(json);
      if (!parsed.success) {
        throw new GiftApiError({ code: "INVALID_RESPONSE", status: response.status });
      }
      return parsed.data;
    } catch (error) {
      if (error instanceof GiftApiError) throw error;
      if (isAbortError(error) || controller.signal.aborted) {
        throw new GiftApiError({ code: timedOut ? "REQUEST_TIMEOUT" : "REQUEST_CANCELLED" });
      }
      throw new GiftApiError({ code: "NETWORK_ERROR", cause: error });
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onExternalAbort);
    }
  },
};
