export function SpeakerIndicator() {
  return (
    <span className="absolute right-2 top-2 inline-flex items-center gap-2 rounded-full bg-gold-500/15 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-gold-400">
      <span aria-hidden className="size-1.5 rounded-full bg-gold-400" />
      Speaking now
    </span>
  );
}
