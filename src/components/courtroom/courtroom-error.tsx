"use client";

interface CourtroomErrorProps {
  message: string | null;
  onRetry: () => void;
}

export function CourtroomError({ message, onRetry }: CourtroomErrorProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-danger/40 bg-surface/70 p-8 text-center"
    >
      <h2 className="font-display text-2xl text-snow-50">The court could not start</h2>
      <p className="mt-2 text-sm text-text-muted">{message ?? "Something went wrong."}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
      >
        Try again
      </button>
    </div>
  );
}
