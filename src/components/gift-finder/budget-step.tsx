"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BUDGET_LIMITS, CURRENCY_OPTIONS } from "@/lib/constants/gift-finder";
import type { Currency } from "@/lib/validations/gift-request";
import { cn } from "@/lib/utils";

const PRESETS: Array<{ label: string; min: number; max: number; currency: Currency }> = [
  { label: "Under $25", min: 0, max: 25, currency: "USD" },
  { label: "$25–$50", min: 25, max: 50, currency: "USD" },
  { label: "$50–$100", min: 50, max: 100, currency: "USD" },
  { label: "$100–$200", min: 100, max: 200, currency: "USD" },
  { label: "$200+", min: 200, max: 500, currency: "USD" },
];

function symbol(currency: Currency) {
  return ({ USD: "$", EUR: "€", GBP: "£", PKR: "Rs " } as const)[currency];
}
function fmt(currency: Currency, n: number) {
  return `${symbol(currency)}${n.toLocaleString()}`;
}

export function BudgetStep({
  value,
  onChange,
  errors,
}: {
  value: { min: number; max: number; currency: Currency };
  onChange: (patch: Partial<{ min: number; max: number; currency: Currency }>) => void;
  errors: { min?: string; max?: string; currency?: string };
}) {
  const clamp = (n: number) => Math.min(BUDGET_LIMITS.max, Math.max(BUDGET_LIMITS.min, Math.round(n)));
  const setMin = (raw: string) => {
    if (raw === "") return;
    const n = Number(raw);
    if (Number.isNaN(n)) return;
    onChange({ min: clamp(n) });
  };
  const setMax = (raw: string) => {
    if (raw === "") return;
    const n = Number(raw);
    if (Number.isNaN(n)) return;
    onChange({ max: clamp(n) });
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-accent text-2xl text-[#8f2f2f]">The practical bit</p>
        <h2 data-step-heading tabIndex={-1} className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#163b2d] outline-none sm:text-[2.2rem]">What&apos;s your budget?</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#5d6d65] sm:text-base">Set a range so the elves can find something thoughtful without the drama.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-end">
        <div className="space-y-2">
          <Label className="text-sm font-semibold text-[#244236]">Currency</Label>
          <Select value={value.currency} onValueChange={(v) => v && onChange({ currency: v as Currency })}>
            <SelectTrigger className="min-h-12 w-full rounded-xl border-[#ccd9d1] bg-white/80 px-4 text-base text-[#1f342c]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCY_OPTIONS.map((c) => (
                <SelectItem key={c} value={c}>{c} ({symbol(c).trim()})</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="rounded-2xl border border-[#dbe6df] bg-white/65 px-4 py-3">
          <p className="text-xs font-medium tracking-[0.14em] text-[#6b7a72] uppercase">Live range</p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#163b2d]">
            {fmt(value.currency, value.min)} <span className="text-[#7a8a82]">to</span> {fmt(value.currency, value.max)}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <Label className="text-sm font-semibold text-[#244236]">Budget range</Label>
          <p className="text-xs text-[#6a7a71]">{fmt(value.currency, BUDGET_LIMITS.min)} – {fmt(value.currency, BUDGET_LIMITS.max)}</p>
        </div>
        <div className="px-1 pt-2">
          <Slider
            value={[value.min, value.max]}
            min={BUDGET_LIMITS.min}
            max={Math.max(BUDGET_LIMITS.max, value.max, 500)}
            step={1}
            onValueChange={(next) => {
              const arr = Array.isArray(next) ? next : [value.min, value.max];
              const [min, max] = arr as number[];
              onChange({ min: clamp(min ?? value.min), max: clamp(max ?? value.max) });
            }}
            aria-label="Budget range"
          />
        </div>
        <div className="flex justify-between text-xs text-[#6f7f76]">
          <span>Min</span><span>Max</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="budgetMin" className="text-sm font-semibold text-[#244236]">Minimum</Label>
          <Input id="budgetMin" type="number" inputMode="numeric" min={BUDGET_LIMITS.min} max={BUDGET_LIMITS.max} value={value.min}
            onChange={(e) => setMin(e.target.value)}
            className="min-h-12 rounded-xl border-[#ccd9d1] bg-white/80 px-4 text-base text-[#1f342c]" aria-invalid={!!errors.min} />
          {errors.min ? <p className="text-sm text-[#b04a4a]">{errors.min}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="budgetMax" className="text-sm font-semibold text-[#244236]">Maximum</Label>
          <Input id="budgetMax" type="number" inputMode="numeric" min={BUDGET_LIMITS.min} max={BUDGET_LIMITS.max} value={value.max}
            onChange={(e) => setMax(e.target.value)}
            className="min-h-12 rounded-xl border-[#ccd9d1] bg-white/80 px-4 text-base text-[#1f342c]" aria-invalid={!!errors.max} />
          {errors.max ? <p className="text-sm text-[#b04a4a]">{errors.max}</p> : null}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-[#244236]">Quick presets</p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => {
            const active = value.min === p.min && value.max === p.max && value.currency === p.currency;
            return (
              <button key={p.label} type="button" onClick={() => onChange({ min: p.min, max: p.max, currency: p.currency })}
                className={cn("min-h-10 rounded-full border px-3.5 py-2 text-sm font-medium transition",
                  active ? "border-[#2f7a57] bg-[#e8f3ec] text-[#173b2d]" : "border-[#d7e2db] bg-white/70 text-[#41544b] hover:bg-white")}>
                {p.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-[#6f7f76]">Presets use USD. You can switch currency and adjust the numbers anytime.</p>
      </div>
    </div>
  );
}
