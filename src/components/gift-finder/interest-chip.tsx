"use client";

import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function InterestChip({
  label,
  icon: Icon,
  selected,
  onToggle,
  removable,
  onRemove,
}: {
  label: string;
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  selected?: boolean;
  onToggle?: () => void;
  removable?: boolean;
  onRemove?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition duration-200 focus-visible:outline-none",
        selected
          ? "border-[#2f7a57] bg-[#e8f3ec] text-[#173b2d] shadow-[0_6px_16px_rgba(47,122,87,0.12)]"
          : "border-[#d5dfd8] bg-white/75 text-[#3f5248] hover:border-[#9ab8a8] hover:bg-white",
      )}
    >
      {Icon ? <Icon className="size-4 shrink-0" aria-hidden={true} /> : null}
      <span>{label}</span>
      {selected && !removable ? <Check className="size-4 shrink-0 text-[#2f7a57]" aria-hidden={true} /> : null}
      {removable ? (
        <span
          role="button"
          tabIndex={0}
          aria-label={`Remove ${label}`}
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              e.stopPropagation();
              onRemove?.();
            }
          }}
          className="ml-0.5 rounded-full p-0.5 text-[#6b7a72] hover:bg-[#dce8e2] hover:text-[#173b2d]"
        >
          <X className="size-3.5" aria-hidden={true} />
        </span>
      ) : null}
    </button>
  );
}
