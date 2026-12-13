export function CourtroomLoading() {
  return (
    <div
      role="status"
      className="rounded-2xl border border-border-soft bg-surface/70 p-8 text-center"
    >
      <p className="font-display text-xl text-snow-50">The court is deliberating…</p>
      <p className="mt-2 text-sm text-text-muted">The elves are gathering their cases.</p>
    </div>
  );
}
