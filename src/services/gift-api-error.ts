import type { ApiErrorCode, ApiErrorDetail } from "@/types/api";

/** Server error codes plus client-side transport/validation failures. */
export type GiftApiErrorCode =
  | ApiErrorCode
  | "NETWORK_ERROR"
  | "REQUEST_TIMEOUT"
  | "REQUEST_CANCELLED"
  | "INVALID_RESPONSE";

const API_ERROR_CODES = [
  "INVALID_JSON",
  "INVALID_INPUT",
  "RATE_LIMITED",
  "INVALID_MODEL_OUTPUT",
  "UPSTREAM_ERROR",
  "UPSTREAM_TIMEOUT",
  "CONFIG_ERROR",
  "INTERNAL_ERROR",
] as const satisfies readonly ApiErrorCode[];

export function isApiErrorCode(value: unknown): value is ApiErrorCode {
  return typeof value === "string" && (API_ERROR_CODES as readonly string[]).includes(value);
}

const FRIENDLY_MESSAGES: Record<GiftApiErrorCode, string> = {
  INVALID_JSON: "Please check the recipient information.",
  INVALID_INPUT: "Please check the recipient information.",
  RATE_LIMITED: "The elves are busy. Please wait a moment and try again.",
  INVALID_MODEL_OUTPUT: "The elves couldn't agree on valid recommendations. Please try again.",
  UPSTREAM_ERROR: "The elves hit a snag at the North Pole. Please try again.",
  UPSTREAM_TIMEOUT: "Santa's team took too long to respond. Please try again.",
  CONFIG_ERROR: "The gift court is temporarily unavailable.",
  INTERNAL_ERROR: "Something went wrong in the gift court. Please try again.",
  NETWORK_ERROR: "Please check your internet connection.",
  REQUEST_TIMEOUT: "Santa's team took too long to respond. Please try again.",
  REQUEST_CANCELLED: "The request was cancelled.",
  INVALID_RESPONSE: "We couldn't read the recommendations. Please try again.",
};

export function userFacingMessageFor(code: GiftApiErrorCode): string {
  return FRIENDLY_MESSAGES[code];
}

/** Status-based fallback when a response has no parseable error envelope. */
export function fallbackCodeForStatus(status: number): GiftApiErrorCode {
  switch (status) {
    case 400:
    case 413:
    case 415:
      return "INVALID_INPUT";
    case 401:
    case 403:
      return "CONFIG_ERROR";
    case 429:
      return "RATE_LIMITED";
    case 502:
      return "UPSTREAM_ERROR";
    case 503:
      return "CONFIG_ERROR";
    case 504:
      return "UPSTREAM_TIMEOUT";
    default:
      return status >= 500 ? "INTERNAL_ERROR" : "INVALID_INPUT";
  }
}

/**
 * Typed, user-safe client error. The message is always our friendly copy -
 * raw server messages, stack traces, and provider errors are never exposed.
 */
export class GiftApiError extends Error {
  readonly code: GiftApiErrorCode;
  readonly status?: number;
  readonly details?: ApiErrorDetail[];
  readonly retryAfterSeconds?: number;

  constructor(args: {
    code: GiftApiErrorCode;
    status?: number;
    details?: ApiErrorDetail[];
    retryAfterSeconds?: number;
    cause?: unknown;
  }) {
    super(
      userFacingMessageFor(args.code),
      args.cause === undefined ? undefined : { cause: args.cause },
    );
    this.name = "GiftApiError";
    this.code = args.code;
    this.status = args.status;
    this.details = args.details;
    this.retryAfterSeconds = args.retryAfterSeconds;
  }
}
