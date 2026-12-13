"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FormNavigation({
  canGoBack,
  isLast,
  submitting,
  onBack,
  onNext,
}: {
  canGoBack: boolean;
  isLast: boolean;
  submitting?: boolean;
  onBack: () => void;
  onNext: () => void;
}) {
  const handleNext = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    onNext();
  };

  return (
    <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#d8e2d8] pt-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {canGoBack ? (
          <Button type="button" variant="outline" onClick={onBack} className="min-h-11 w-full border-[#cfdad2] bg-white/60 px-5 text-[#244236] hover:bg-white sm:w-auto">
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            Back
          </Button>
        ) : (
          <p className="text-sm text-[#6a7a71]">Answer a few quick questions.</p>
        )}
      </div>
      {isLast ? (
        <Button type="submit" disabled={submitting} className="min-h-12 w-full rounded-full bg-holly-600 px-7 text-white hover:bg-holly-500 sm:w-auto">
          {submitting ? "Opening the Court..." : "Let the Elves Debate"}
          <ArrowRight data-icon="inline-end" aria-hidden="true" />
        </Button>
      ) : (
        <Button type="button" onClick={handleNext} className="min-h-12 w-full rounded-full bg-[#1f5a43] px-7 text-white hover:bg-[#184a37] sm:w-auto">
          Continue
          <ArrowRight data-icon="inline-end" aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
