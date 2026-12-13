import Link from "next/link";

interface CourtroomEmptyProps {
  message: string;
}

export function CourtroomEmpty({ message }: CourtroomEmptyProps) {
  return (
    <div className="rounded-2xl border border-border-soft bg-surface/70 p-8 text-center">
      <h2 className="font-display text-2xl text-snow-50">The court is not in session</h2>
      <p className="mt-2 text-sm text-text-muted">{message}</p>
      <Link
        href="/gift-finder"
        className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
      >
        Return to Gift Finder
      </Link>
    </div>
  );
}
