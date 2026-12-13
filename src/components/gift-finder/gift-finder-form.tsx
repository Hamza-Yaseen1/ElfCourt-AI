"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { RotateCcw, Sparkles, PencilLine } from "lucide-react";
import { giftRequestSchema } from "@/lib/validations/gift-request";
import { BUDGET_LIMITS } from "@/lib/constants/gift-finder";
import { useGiftFinderStore } from "@/store/gift-finder-store";
import { FormProgress } from "./form-progress";
import { FormNavigation } from "./form-navigation";
import { CharacterGuide } from "./character-guide";
import { RecipientStep } from "./recipient-step";
import { InterestsStep } from "./interests-step";
import { BudgetStep } from "./budget-step";
import { PreferencesStep } from "./preferences-step";
import { GiftSummary } from "./gift-summary";
import { BACKGROUND_ASSETS } from "@/lib/constants/assets";
import { useCourtStore } from "@/store/court-store";
import { z } from "zod";

type GiftRequestInput = z.input<typeof giftRequestSchema>;

const stepsFields: Array<Array<keyof GiftRequestInput | "budget.min" | "budget.max" | "budget.currency">> = [
  ["recipientName", "relationship"],
  ["interests"],
  ["budget.min", "budget.max", "budget.currency"],
  ["notes"], // Index 3: Additional Preferences + Review Summary
];

const defaultValues: GiftRequestInput = {
  recipientName: "",
  relationship: "",
  interests: [],
  budget: { min: BUDGET_LIMITS.defaultMin, max: BUDGET_LIMITS.defaultMax, currency: "USD" },
  notes: "",
};

export function GiftFinderForm() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { step, draft, submittedRequest, setStep, nextStep, prevStep, updateDraft, toggleInterest, addCustomInterest, removeInterest, setSubmittedRequest, reset } =
    useGiftFinderStore();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const submitLockRef = useRef(false);
  const didMountRef = useRef(false);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    panelRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    const heading = panelRef.current?.querySelector<HTMLElement>("[data-step-heading]");
    heading?.focus({ preventScroll: true });
  }, [step, reduce]);

  const form = useForm<GiftRequestInput>({
    resolver: zodResolver(giftRequestSchema),
    defaultValues: { ...defaultValues, ...draft, budget: { ...defaultValues.budget, ...draft.budget } },
    mode: "onBlur",
  });

  const watched = useWatch({ control: form.control });
  const base = form.getValues();
  const v: GiftRequestInput = {
    recipientName: watched?.recipientName ?? base.recipientName ?? defaultValues.recipientName,
    relationship: watched?.relationship ?? base.relationship ?? "",
    interests: watched?.interests ?? base.interests ?? [],
    budget: {
      min: watched?.budget?.min ?? base.budget?.min ?? defaultValues.budget.min,
      max: watched?.budget?.max ?? base.budget?.max ?? defaultValues.budget.max,
      currency: watched?.budget?.currency ?? base.budget?.currency ?? "USD",
    },
    notes: watched?.notes ?? base.notes ?? "",
  };

  function sync(patch: Partial<GiftRequestInput>) {
    const next = { ...form.getValues(), ...patch } as GiftRequestInput;
    updateDraft({
      recipientName: next.recipientName,
      relationship: next.relationship ?? "",
      interests: next.interests ?? [],
      notes: next.notes ?? "",
      budget: {
        min: next.budget?.min ?? defaultValues.budget.min,
        max: next.budget?.max ?? defaultValues.budget.max,
        currency: next.budget?.currency ?? "USD",
      },
    });
  }

  async function handleNext() {
    setSubmitError(null);
    
    // Guard: Don't advance if already on last step
    if (step >= 3) return;
    
    const fields = stepsFields[step];
    const ok = await form.trigger(fields, { shouldFocus: true });
    if (!ok) return;
    sync({});
    nextStep();
  }

  function handleBack() {
    setSubmitError(null);
    sync({});
    prevStep();
  }

  function goToStep(target: 0 | 1 | 2 | 3) {
    setSubmitError(null);
    sync({});
    setStep(target);
  }

  async function handleSubmit() {
    if (submitLockRef.current) return;
    submitLockRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const ok = await form.trigger(undefined, { shouldFocus: true });
      if (!ok) {
        const order: Array<{ step: 0 | 1 | 2 | 3; fields: (keyof GiftRequestInput)[] }> = [
          { step: 0, fields: ["recipientName", "relationship"] },
          { step: 1, fields: ["interests"] },
          { step: 2, fields: ["budget"] },
          { step: 3, fields: ["notes"] },
        ];
        for (const item of order) {
          const valid = await form.trigger(item.fields);
          if (!valid) { setStep(item.step); return; }
        }
        return;
      }
      const parsed = giftRequestSchema.safeParse(form.getValues());
      if (!parsed.success) {
        setSubmitError("Please fix the highlighted fields before continuing.");
        return;
      }
      const data = parsed.data;
      updateDraft({ ...data, relationship: data.relationship ?? "", notes: data.notes ?? "" });
      const courtStore = useCourtStore.getState();
      courtStore.startNewSearch();
      courtStore.setSubmittedRequest(data);
      router.push("/courtroom");
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  }

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    e.stopPropagation();
    // Only process on step 3
    if (step !== 3) return;
    // Allow submission
    void handleSubmit();
  }

  function handleReset() {
    if (!confirmReset) { setConfirmReset(true); return; }
    reset();
    form.reset(defaultValues);
    setConfirmReset(false);
    setSubmitError(null);
  }

  const fieldErr = (name: string) => {
    const parts = name.split(".");
    let cur: unknown = form.formState.errors;
    for (const p of parts) {
      if (typeof cur !== "object" || cur === null) return undefined;
      cur = (cur as Record<string, unknown>)[p];
    }
    if (typeof cur === "object" && cur !== null && "message" in cur) {
      const msg = (cur as { message?: unknown }).message;
      return typeof msg === "string" ? msg : undefined;
    }
    return undefined;
  };

  const motionProps = reduce
    ? {}
    : {
        initial: { opacity: 0, x: 16 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -16 },
        transition: { duration: 0.24, ease: "easeOut" as const },
      };

  const summaryDraft = {
    recipientName: v.recipientName ?? "",
    relationship: v.relationship ?? "",
    interests: v.interests ?? [],
    budget: {
      min: v.budget?.min ?? defaultValues.budget.min,
      max: v.budget?.max ?? defaultValues.budget.max,
      currency: v.budget?.currency ?? "USD",
    },
    notes: v.notes ?? "",
  };
  const formError = submitError;

  return (
    <main className="relative min-h-screen overflow-x-clip bg-[#f6efe2] text-ink-900">
      <div className="absolute inset-0 z-0">
        <Image src={BACKGROUND_ASSETS.winterCourt.src} alt={BACKGROUND_ASSETS.winterCourt.alt} fill priority sizes="100vw" className="object-cover object-[center_35%] opacity-[0.22]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(246,239,226,0.88)_0%,rgba(246,239,226,0.94)_40%,rgba(239,231,216,0.98)_100%)]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-accent text-2xl text-[#8f2f2f]">The Gift Finder</p>
            <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#163b2d] sm:text-4xl">Tell the court who you&apos;re shopping for</h1>
          </div>
          <button type="button" onClick={handleReset} className="inline-flex min-h-10 w-fit items-center gap-2 rounded-full border border-[#d4ddd6] bg-white/60 px-4 text-sm font-medium text-[#4f6158] hover:bg-white">
            <RotateCcw className="size-4" aria-hidden="true" />
            <span>{confirmReset ? "Click again to reset" : "Start over"}</span>
          </button>
        </div>

        {confirmReset ? <p className="mb-4 text-sm text-[#8a5a2a]">Click &ldquo;Start over&rdquo; again to clear this form. Your entered details will be lost.</p> : null}

        {submittedRequest ? (
          <div className="rounded-[28px] border border-white/60 bg-[rgba(255,251,245,0.76)] p-6 shadow-[0_20px_60px_rgba(50,35,20,0.10)] backdrop-blur-xl sm:p-8">
            <div className="mx-auto max-w-2xl text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#e8f3ec] text-[#2f7a57]">
                <Sparkles className="size-7" aria-hidden="true" />
              </div>
              <p className="mt-5 font-accent text-2xl text-[#8f2f2f]">Ready for court</p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#163b2d] sm:text-4xl">Recipient details are ready</h2>
              <p className="mt-3 text-base leading-7 text-[#5d6d65]">Your answers are validated and saved for the next step. The AI debate and Santa&apos;s verdict will be connected in a later step.</p>
            </div>
            <div className="mx-auto mt-8 max-w-2xl">
              <GiftSummary draft={{ ...submittedRequest, relationship: submittedRequest.relationship ?? "", notes: submittedRequest.notes ?? "" }} onEdit={(s) => { setSubmittedRequest(null); goToStep(s); }} />
            </div>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button type="button" onClick={() => { setSubmittedRequest(null); goToStep(0); }} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#cfdad2] bg-white/70 px-6 py-3 text-sm font-semibold text-[#244236] hover:bg-white">
                <PencilLine className="size-4" aria-hidden="true" />
                Edit details
              </button>
              <Link href="/" className="inline-flex min-h-12 items-center justify-center rounded-full bg-holly-600 px-7 py-3 text-sm font-semibold text-white hover:bg-holly-500">
                Back to home
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:items-start lg:gap-6">
            <div className="rounded-[28px] border border-white/55 bg-[rgba(255,251,245,0.62)] p-4 shadow-[0_16px_45px_rgba(50,35,20,0.08)] backdrop-blur-xl sm:p-5 lg:sticky lg:top-24">
              <CharacterGuide step={step} />
              <div className="mt-5 hidden rounded-2xl border border-[#dfd7c7] bg-[#f8f3e8]/80 p-4 lg:block">
                <p className="text-xs font-semibold tracking-[0.16em] text-[#6d7d74] uppercase">What happens next</p>
                <p className="mt-2 text-sm leading-6 text-[#5e6e66]">After this, your details will be sent to the Elf Court API so Oliver, Rosie, and Ziggy can debate and Santa can choose a winner.</p>
              </div>
            </div>

            <div ref={panelRef} tabIndex={-1} className="scroll-mt-24 rounded-[28px] border border-white/60 bg-[rgba(255,251,245,0.8)] p-5 shadow-[0_20px_60px_rgba(50,35,20,0.10)] backdrop-blur-xl outline-none sm:p-7">
              <FormProgress current={step} />

              <form className="mt-6" onSubmit={handleFormSubmit} noValidate autoComplete="off">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={step} {...motionProps}>
                    {step === 0 && (
                      <RecipientStep
                        value={{ recipientName: v.recipientName ?? "", relationship: v.relationship ?? "" }}
                        onChange={(patch) => {
                          if (patch.recipientName !== undefined) { form.setValue("recipientName", patch.recipientName, { shouldDirty: true, shouldValidate: !!form.formState.errors.recipientName }); sync({ recipientName: patch.recipientName }); }
                          if (patch.relationship !== undefined) { form.setValue("relationship", patch.relationship, { shouldDirty: true }); sync({ relationship: patch.relationship }); }
                        }}
                        errors={{ recipientName: fieldErr("recipientName"), relationship: fieldErr("relationship") }}
                      />
                    )}
                    {step === 1 && (
                      <InterestsStep
                        interests={v.interests ?? []}
                        onToggle={(interest) => {
                          toggleInterest(interest);
                          const current = form.getValues("interests") ?? [];
                          const exists = current.some((i) => i.toLowerCase() === interest.toLowerCase());
                          const next = exists ? current.filter((i) => i.toLowerCase() !== interest.toLowerCase()) : [...current, interest];
                          form.setValue("interests", next, { shouldDirty: true, shouldValidate: !!form.formState.errors.interests });
                          updateDraft({ interests: next });
                        }}
                        onAdd={(interest) => {
                          const ok = addCustomInterest(interest);
                          if (ok) {
                            const next = [...(form.getValues("interests") ?? []), interest.trim().replace(/\s+/g, " ")];
                            form.setValue("interests", next, { shouldDirty: true, shouldValidate: !!form.formState.errors.interests });
                            updateDraft({ interests: next });
                          }
                          return ok;
                        }}
                        onRemove={(interest) => {
                          removeInterest(interest);
                          const next = (form.getValues("interests") ?? []).filter((i) => i !== interest);
                          form.setValue("interests", next, { shouldDirty: true, shouldValidate: !!form.formState.errors.interests });
                          updateDraft({ interests: next });
                        }}
                        error={fieldErr("interests")}
                      />
                    )}
                    {step === 2 && (
                      <BudgetStep
                        value={{ min: v.budget?.min ?? defaultValues.budget.min, max: v.budget?.max ?? defaultValues.budget.max, currency: v.budget?.currency ?? "USD" }}
                        onChange={(patch) => {
                          const current = form.getValues("budget");
                          const next = { ...current, ...patch };
                          form.setValue("budget", next, { shouldDirty: true, shouldValidate: !!form.formState.errors.budget });
                          updateDraft({ budget: { min: next.min ?? defaultValues.budget.min, max: next.max ?? defaultValues.budget.max, currency: next.currency ?? "USD" } });
                        }}
                        errors={{ min: fieldErr("budget.min"), max: fieldErr("budget.max"), currency: fieldErr("budget.currency") }}
                      />
                    )}
                    {step === 3 && (
                      <div className="space-y-6">
                        <PreferencesStep
                          value={v.notes ?? ""}
                          onChange={(val) => { form.setValue("notes", val, { shouldDirty: true, shouldValidate: !!form.formState.errors.notes }); updateDraft({ notes: val }); }}
                          error={fieldErr("notes")}
                        />
                        <GiftSummary draft={summaryDraft} onEdit={goToStep} />
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {formError ? <p className="mt-4 text-sm text-[#b04a4a]" role="alert">{formError}</p> : null}

                <FormNavigation
                  canGoBack={step > 0}
                  isLast={step === 3}
                  submitting={isSubmitting}
                  onBack={handleBack}
                  onNext={handleNext}
                />
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
