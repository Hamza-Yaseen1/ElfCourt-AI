import Link from "next/link";
import { Container, BrandLogo } from "@/components/common";

const links = [
  { href: "/#meet-the-elves", label: "Meet the Elves" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/gift-finder", label: "Find a Gift" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-evergreen-950 text-snow-50">
      <Container className="grid gap-10 py-12 sm:py-14 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
        <div className="space-y-5">
          <Link href="/" className="inline-flex items-center gap-3">
            <BrandLogo className="w-12 sm:w-14" sizes="56px" />
            <div>
              <p className="font-display text-2xl font-semibold tracking-tight">
                ElfCourt <span className="text-gold-400">AI</span>
              </p>
              <p className="font-accent text-lg text-[#ecdcc2]">Where every gift gets its day in court.</p>
            </div>
          </Link>
          <p className="max-w-md text-sm leading-7 text-snow-50/72">
            A festive AI gift finder where three opinionated elves make their case and Santa delivers the final verdict.
          </p>
        </div>

        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between lg:justify-end lg:gap-14">
          <nav aria-label="Footer" className="flex flex-col gap-3">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="text-sm text-snow-50/78 transition hover:text-gold-400">
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-400">Made with care</p>
            <p className="text-sm text-snow-50/72">Built for AI Sprouts Winter Hackathon</p>
          </div>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-5 text-xs text-snow-50/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 ElfCourt AI. All rights reserved.</p>
          <p className="font-accent text-sm text-snow-50/65">Santa has the final word.</p>
        </Container>
      </div>
    </footer>
  );
}
