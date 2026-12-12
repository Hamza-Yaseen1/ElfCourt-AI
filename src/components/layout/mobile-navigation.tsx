"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

interface NavLink {
  href: string;
  label: string;
}

export function MobileNavigation({ links }: { links: readonly NavLink[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-snow-50 backdrop-blur-md transition hover:bg-white/[0.16]"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {open ? (
        <div
          id="mobile-nav"
          className="absolute left-4 right-4 top-[calc(100%+0.75rem)] rounded-2xl border border-white/20 bg-[rgba(18,56,42,0.82)] p-4 shadow-[0_20px_50px_rgba(2,10,7,0.35)] backdrop-blur-xl"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-base font-medium text-snow-50/90 transition hover:bg-white/[0.08] hover:text-gold-400"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/gift-finder"
              onClick={() => setOpen(false)}
              className="mt-3 inline-flex min-h-12 items-center justify-center rounded-full bg-holly-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(127,29,29,0.28)] transition hover:bg-holly-500"
            >
              Find a Gift
            </Link>
          </nav>
        </div>
      ) : null}
    </div>
  );
}

