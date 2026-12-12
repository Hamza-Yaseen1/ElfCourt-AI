export type ApiErrorCode =
  | "INVALID_JSON"
  | "INVALID_INPUT"
  | "RATE_LIMITED"
  | "INVALID_MODEL_OUTPUT"
  | "UPSTREAM_ERROR"
  | "UPSTREAM_TIMEOUT"
  | "CONFIG_ERROR"
  | "INTERNAL_ERROR";

export type ApiErrorDetail = { path: string; message: string };

export class ApiRouteError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details?: ApiErrorDetail[];
  readonly retryAfterSeconds?: number;
  readonly expose: boolean;

  constructor(args: {
    status: number;
    code: ApiErrorCode;
    message: string;
    details?: ApiErrorDetail[];
    retryAfterSeconds?: number;
    expose?: boolean;
    cause?: unknown;
  }) {
    super(args.message, args.cause === undefined ? undefined : { cause: args.cause });
    this.name = "ApiRouteError";
    this.status = args.status;
    this.code = args.code;
    this.details = args.details;
    this.retryAfterSeconds = args.retryAfterSeconds;
    this.expose = args.expose ?? true;
  }
}

export function asApiRouteError(error: unknown): ApiRouteError {
  if (error instanceof ApiRouteError) return error;
  return new ApiRouteError({
    status: 500,
    code: "INTERNAL_ERROR",
    message: "Something went wrong while preparing your gift recommendations.",
    expose: false,
    cause: error,
  });
}

export function errorHeaders(error: ApiRouteError): HeadersInit | undefined {
  if (error.retryAfterSeconds === undefined) return undefined;
  return { "Retry-After": String(error.retryAfterSeconds) };
}

export function toErrorBody(error: ApiRouteError) {
  return {
    error: {
      code: error.code,
      message: error.message,
      ...(error.details && error.details.length > 0 ? { details: error.details } : {}),
    },
  };
}

export function zodDetails(issues: { path: PropertyKey[]; message: string }[]): ApiErrorDetail[] {
  return issues.map((issue) => ({
    path: issue.path.map(String).join(".") || "body",
    message: issue.message,
  }));
}
