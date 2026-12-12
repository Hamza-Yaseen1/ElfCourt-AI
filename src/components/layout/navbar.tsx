import Link from "next/link";
import { Container, BrandLogo } from "@/components/common";
import { MobileNavigation } from "@/components/layout/mobile-navigation";

const links = [
  { href: "/#meet-the-elves", label: "Meet the Elves" },
  { href: "/#how-it-works", label: "How It Works" },
] as const;

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/15 bg-[rgba(12,46,34,0.55)] backdrop-blur-xl backdrop-saturate-150">
      <Container className="flex h-[72px] items-center justify-between gap-4 sm:h-20">
        <Link href="/" className="group flex min-w-0 items-center gap-3 rounded-md focus-visible:outline-none">
          <BrandLogo priority className="w-10 shrink-0 sm:w-12" sizes="48px" />
          <div className="min-w-0 leading-none">
            <p className="font-display text-xl font-semibold tracking-tight text-snow-50 sm:text-2xl">
              ElfCourt <span className="text-gold-400">AI</span>
            </p>
            <p className="mt-1 hidden font-accent text-[15px] text-[#ecdcc2] sm:block">
              The North Pole Gift Court
            </p>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-snow-50/85 transition-colors hover:text-gold-400"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:block">
          <Link
            href="/gift-finder"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-holly-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(127,29,29,0.28)] transition duration-200 hover:-translate-y-0.5 hover:bg-holly-500 focus-visible:outline-none"
          >
            Find a Gift
          </Link>
        </div>

        <MobileNavigation links={links} />
      </Container>
    </header>
  );
}

