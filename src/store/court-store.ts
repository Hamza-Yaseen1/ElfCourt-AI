import { create } from "zustand";
import type { GiftRequest } from "@/lib/validations/gift-request";
import type { GiftResponse } from "@/lib/validations/gift-response";

export type CourtPhase =
  | "idle"
  | "collecting"
  | "ready"
  | "loading"
  | "debating"
  | "verdict"
  | "error";

export interface CourtState {
  phase: CourtPhase;
  submittedRequest: GiftRequest | null;
  giftResponse: GiftResponse | null;
  currentDebateIndex: number;
  error: string | null;
  startNewSearch: () => void;
  startGeneration: () => void;
  setSubmittedRequest: (request: GiftRequest) => void;
  setGiftResponse: (response: GiftResponse) => void;
  advanceDebate: () => void;
  replayDebate: () => void;
  showVerdict: () => void;
  setError: (message: string) => void;
  retry: () => void;
  clearResults: () => void;
}

const initialState = {
  phase: "idle" as CourtPhase,
  submittedRequest: null,
  giftResponse: null,
  currentDebateIndex: 0,
  error: null,
};

export const useCourtStore = create<CourtState>((set) => ({
  ...initialState,
  startNewSearch: () =>
    set({
      phase: "idle",
      submittedRequest: null,
      giftResponse: null,
      currentDebateIndex: 0,
      error: null,
    }),
  startGeneration: () => set({ phase: "loading", error: null }),
  setSubmittedRequest: (request) =>
    set({ submittedRequest: request, phase: "ready", error: null }),
  setGiftResponse: (response) =>
    set((s) => {
      if (s.phase !== "loading") return s;
      return {
        ...s,
        giftResponse: response,
        phase: "debating",
        currentDebateIndex: 0,
      };
    }),
  advanceDebate: () =>
    set((s) => {
      if (!s.giftResponse) return s;
      if (s.currentDebateIndex < s.giftResponse.debate.length - 1) {
        return { ...s, currentDebateIndex: s.currentDebateIndex + 1 };
      }
      return { ...s, phase: "verdict" };
    }),
  replayDebate: () => set({ currentDebateIndex: 0, phase: "debating" }),
  showVerdict: () => set({ phase: "verdict" }),
  setError: (message) => set({ phase: "error", error: message }),
  retry: () => set({ phase: "loading", error: null }),
  clearResults: () =>
    set((s) => ({
      ...s,
      giftResponse: null,
      currentDebateIndex: 0,
      phase: s.submittedRequest ? "ready" : "idle",
    })),
}));
