"use client";

import { useEffect, useState } from "react";
import type { ApiErrorDetail } from "@/types/api";
import type { GiftRequest } from "@/lib/validations/gift-request";
import type { GiftResponse } from "@/lib/validations/gift-response";
import { GiftApiError, type GiftApiErrorCode } from "@/services/gift-api-error";
import { giftFinderClient } from "@/services/gift-finder-client";
import { useCourtStore } from "@/store/court-store";

export type GiftGenerationStatus = "idle" | "loading" | "success" | "error" | "cancelled";

export interface GiftGenerationErrorInfo {
  code: GiftApiErrorCode;
  message: string;
  details?: ApiErrorDetail[];
  retryAfterSeconds?: number;
}

export interface GiftGenerationControllerDeps {
  submitGiftRequest: (
    request: GiftRequest,
    options?: { signal?: AbortSignal },
  ) => Promise<GiftResponse>;
  clearResults: () => void;
  setSubmittedRequest: (request: GiftRequest) => void;
  startGeneration: () => void;
  setGiftResponse: (response: GiftResponse) => void;
  setCourtError: (message: string) => void;
  setStatus: (status: GiftGenerationStatus) => void;
  setError: (error: GiftGenerationErrorInfo | null) => void;
}

export interface GiftGenerationController {
  generate: (request: GiftRequest) => Promise<GiftResponse | undefined>;
  retry: () => Promise<GiftResponse | undefined>;
  cancel: () => void;
  reset: () => void;
  dispose: () => void;
}

/**
 * Framework-free core of the generation hook so request-identity and
 * cancellation behavior can be tested without rendering React.
 *
 * `sequence` invalidates every in-flight result as soon as a newer request
 * starts or the request is cancelled - a stale response can never overwrite
 * newer court state, even if two requests both reached the loading phase.
 */
export function createGiftGenerationController(
  deps: GiftGenerationControllerDeps,
): GiftGenerationController {
  let sequence = 0;
  let activeController: AbortController | null = null;
  let lastRequest: GiftRequest | null = null;

  async function run(request: GiftRequest): Promise<GiftResponse | undefined> {
    const seq = ++sequence;
    activeController?.abort();
    const controller = new AbortController();
    activeController = controller;
    lastRequest = request;

    deps.clearResults();
    deps.setSubmittedRequest(request);
    deps.startGeneration();
    deps.setError(null);
    deps.setStatus("loading");

    try {
      const response = await deps.submitGiftRequest(request, { signal: controller.signal });
      if (seq !== sequence) return undefined;
      deps.setGiftResponse(response);
      deps.setStatus("success");
      return response;
    } catch (error) {
      if (seq !== sequence) return undefined;
      if (error instanceof GiftApiError) {
        if (process.env.NODE_ENV === "development") {
          // Safe metadata only: no recipient data, notes, payloads, or keys.
          console.warn(
            JSON.stringify({
              event: "gift.generation.client_error",
              code: error.code,
              status: error.status ?? null,
              retryAfterSeconds: error.retryAfterSeconds ?? null,
              detailPaths: error.details?.map((detail) => detail.path).slice(0, 8) ?? [],
            }),
          );
        }
        if (error.code === "REQUEST_CANCELLED") {
          deps.setStatus("cancelled");
          return undefined;
        }
        const info: GiftGenerationErrorInfo = {
          code: error.code,
          message: error.message,
          details: error.details,
          retryAfterSeconds: error.retryAfterSeconds,
        };
        deps.setCourtError(error.message);
        deps.setError(info);
        deps.setStatus("error");
        return undefined;
      }
      const info: GiftGenerationErrorInfo = {
        code: "INTERNAL_ERROR",
        message: "Something went wrong in the gift court. Please try again.",
      };
      deps.setCourtError(info.message);
      deps.setError(info);
      deps.setStatus("error");
      return undefined;
    } finally {
      if (activeController === controller) activeController = null;
    }
  }

  return {
    generate: run,
    retry: () => (lastRequest ? run(lastRequest) : Promise.resolve(undefined)),
    cancel: () => {
      sequence += 1;
      activeController?.abort();
      activeController = null;
      deps.setError(null);
      deps.setStatus("cancelled");
    },
    reset: () => {
      deps.setError(null);
      deps.setStatus("idle");
    },
    dispose: () => {
      sequence += 1;
      activeController?.abort();
      activeController = null;
    },
  };
}

/** Typed generation hook for the Gift Finder submit flow (no global duplicate state). */
export function useGiftGeneration() {
  const [status, setStatus] = useState<GiftGenerationStatus>("idle");
  const [error, setError] = useState<GiftGenerationErrorInfo | null>(null);
  const [controller] = useState<GiftGenerationController>(() =>
    createGiftGenerationController({
      submitGiftRequest: (request, options) => giftFinderClient.submitGiftRequest(request, options),
      clearResults: () => useCourtStore.getState().clearResults(),
      setSubmittedRequest: (request) => useCourtStore.getState().setSubmittedRequest(request),
      startGeneration: () => useCourtStore.getState().startGeneration(),
      setGiftResponse: (response) => useCourtStore.getState().setGiftResponse(response),
      setCourtError: (message) => useCourtStore.getState().setError(message),
      setStatus,
      setError,
    }),
  );

  useEffect(() => () => controller.dispose(), [controller]);

  return {
    status,
    error,
    generate: controller.generate,
    retry: controller.retry,
    cancel: controller.cancel,
    reset: controller.reset,
  };
}
