import Link from "next/link";
import { Container, DecorativeImage, Reveal } from "@/components/common";
import { DECORATIVE_ASSETS } from "@/lib/constants/assets";

export function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-evergreen-950 py-16 sm:py-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_50%_0%,rgba(31,122,77,0.28),transparent_70%)]" aria-hidden="true" />
      <DecorativeImage asset={DECORATIVE_ASSETS.bells} className="pointer-events-none absolute left-[-1rem] top-8 w-20 rotate-[-12deg] opacity-25 sm:w-28" sizes="112px" />
      <DecorativeImage asset={DECORATIVE_ASSETS.snowflake} className="pointer-events-none absolute bottom-8 right-[-1rem] w-24 opacity-20 sm:w-32" sizes="128px" />

      <Container size="narrow" className="relative">
        <Reveal>
          <div className="rounded-[2rem] border border-white/12 bg-white/[0.05] px-6 py-10 text-center shadow-[0_20px_60px_rgba(0,0,0,0.2)] backdrop-blur-sm sm:px-10 sm:py-14">
            <p className="font-accent text-2xl text-gold-400 sm:text-3xl">The verdict awaits</p>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-snow-50 sm:text-5xl">
              Ready to settle the great gift debate?
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-text-muted sm:text-lg">
              Give the elves a few clues. They&apos;ll do the arguing. Santa will do the deciding.
            </p>
            <div className="mt-8">
              <Link
                href="/gift-finder"
                className="inline-flex min-h-13 items-center justify-center rounded-full bg-holly-600 px-8 py-3.5 text-base font-semibold text-white shadow-[0_14px_34px_rgba(127,29,29,0.34)] transition duration-200 hover:-translate-y-0.5 hover:bg-holly-500"
              >
                Start Finding Gifts
              </Link>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

