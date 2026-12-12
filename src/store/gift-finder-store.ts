import { create } from "zustand";
import { BUDGET_LIMITS } from "@/lib/constants/gift-finder";
import type { GiftRequest } from "@/lib/validations/gift-request";

export type GiftFinderStep = 0 | 1 | 2 | 3;

export interface GiftFinderDraft {
  recipientName: string;
  relationship: string;
  interests: string[];
  budget: { min: number; max: number; currency: GiftRequest["budget"]["currency"] };
  notes: string;
}

interface GiftFinderState {
  step: GiftFinderStep;
  draft: GiftFinderDraft;
  submittedRequest: GiftRequest | null;
  setStep: (step: GiftFinderStep) => void;
  nextStep: () => void;
  prevStep: () => void;
  updateDraft: (patch: Partial<GiftFinderDraft>) => void;
  setBudget: (patch: Partial<GiftFinderDraft["budget"]>) => void;
  toggleInterest: (interest: string) => void;
  addCustomInterest: (interest: string) => boolean;
  removeInterest: (interest: string) => void;
  setSubmittedRequest: (request: GiftRequest | null) => void;
  reset: () => void;
}

export const initialDraft: GiftFinderDraft = {
  recipientName: "",
  relationship: "",
  interests: [],
  budget: { min: BUDGET_LIMITS.defaultMin, max: BUDGET_LIMITS.defaultMax, currency: "USD" },
  notes: "",
};

export const useGiftFinderStore = create<GiftFinderState>((set) => ({
  step: 0,
  draft: initialDraft,
  submittedRequest: null,
  setStep: (step) => set({ step }),
  nextStep: () => set((s) => ({ step: Math.min(3, s.step + 1) as GiftFinderStep })),
  prevStep: () => set((s) => ({ step: Math.max(0, s.step - 1) as GiftFinderStep })),
  updateDraft: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
  setBudget: (patch) => set((s) => ({ draft: { ...s.draft, budget: { ...s.draft.budget, ...patch } } })),
  toggleInterest: (interest) =>
    set((s) => {
      const exists = s.draft.interests.some((i) => i.toLowerCase() === interest.toLowerCase());
      const interests = exists
        ? s.draft.interests.filter((i) => i.toLowerCase() !== interest.toLowerCase())
        : [...s.draft.interests, interest];
      return { draft: { ...s.draft, interests } };
    }),
  addCustomInterest: (interest) => {
    const clean = interest.trim().replace(/\s+/g, " ");
    if (!clean) return false;
    let added = false;
    set((s) => {
      const exists = s.draft.interests.some((i) => i.toLowerCase() === clean.toLowerCase());
      if (exists || clean.length > 40 || s.draft.interests.length >= 8) return s;
      added = true;
      return { draft: { ...s.draft, interests: [...s.draft.interests, clean] } };
    });
    return added;
  },
  removeInterest: (interest) =>
    set((s) => ({ draft: { ...s.draft, interests: s.draft.interests.filter((i) => i !== interest) } })),
  setSubmittedRequest: (request) => set({ submittedRequest: request }),
  reset: () => set({ step: 0, draft: initialDraft, submittedRequest: null }),
}));
