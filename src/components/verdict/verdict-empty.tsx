export function VerdictEmpty({ message }: { message?: string }) {
  return (
    <div className="rounded-[24px] border border-gold-500/30 bg-[#fbf6ea]/95 p-6 text-center text-ink-900">
      <p className="font-display text-2xl text-[#163b2d]">The scroll is blank</p>
      <p className="mt-2 text-sm leading-6 text-[#5d6d65]">
        {message ?? "We couldn't find the winning gift in this verdict. Please run the court again."}
      </p>
    </div>
  );
}
