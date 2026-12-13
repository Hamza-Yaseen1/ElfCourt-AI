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
          <Button 
            type="button" 
            variant="outline" 
            onClick={onBack} 
            className="group min-h-11 w-full border-[#cfdad2] bg-white/60 px-5 text-[#244236] backdrop-blur-sm transition-all duration-200 hover:scale-[1.02] hover:bg-white hover:border-[#244236]/30 active:scale-[0.98] sm:w-auto"
          >
            <ArrowLeft 
              data-icon="inline-start" 
              aria-hidden="true" 
              className="transition-transform duration-300 group-hover:-translate-x-1"
            />
            Back
          </Button>
        ) : (
          <p className="text-sm text-[#6a7a71]">Answer a few quick questions.</p>
        )}
      </div>
      {isLast ? (
        <Button 
          type="submit" 
          disabled={submitting} 
          className="group min-h-12 w-full rounded-full bg-gradient-to-r from-holly-600 to-holly-500 px-7 font-semibold !text-white shadow-lg shadow-holly-600/25 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:from-holly-700 hover:to-holly-600 hover:shadow-xl hover:shadow-holly-600/30 active:scale-[0.98] disabled:scale-100 disabled:opacity-60 sm:w-auto"
        >
          {submitting ? "Opening the Court..." : "Let the Elves Debate"}
          <ArrowRight 
            data-icon="inline-end" 
            aria-hidden="true" 
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </Button>
      ) : (
        <Button 
          type="button" 
          onClick={handleNext} 
          className="group min-h-12 w-full rounded-full bg-gradient-to-r from-[#1f5a43] to-[#2a7055] px-7 font-semibold !text-white shadow-lg shadow-[#1f5a43]/25 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:from-[#184a37] hover:to-[#1f5a43] hover:shadow-xl hover:shadow-[#1f5a43]/30 active:scale-[0.98] sm:w-auto"
        >
          Continue
          <ArrowRight 
            data-icon="inline-end" 
            aria-hidden="true" 
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </Button>
      )}
    </div>
  );
}
