export type ApiErrorCode =
  | "INVALID_JSON"
  | "INVALID_INPUT"
  | "RATE_LIMITED"
  | "INVALID_MODEL_OUTPUT"
  | "UPSTREAM_ERROR"
  | "UPSTREAM_TIMEOUT"
  | "CONFIG_ERROR"
  | "INTERNAL_ERROR";

export interface ApiErrorDetail {
  path: string;
  message: string;
}

export interface ApiErrorBody {
  error: {
    code: ApiErrorCode;
    message: string;
    details?: ApiErrorDetail[];
  };
}

export type ApiError = ApiErrorBody;
