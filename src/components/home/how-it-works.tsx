import { Container, SectionHeading, Reveal } from "@/components/common";
import { Gift, Gavel, MessageCircleHeart } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Tell us about them",
    description: "Share their interests, personality, and your budget. A few details are enough to start the case.",
    icon: Gift,
  },
  {
    number: "02",
    title: "Let the elves debate",
    description: "Three AI elves argue for their favorite gift ideas, each from a completely different point of view.",
    icon: MessageCircleHeart,
  },
  {
    number: "03",
    title: "Santa delivers the verdict",
    description: "Santa weighs the arguments, picks the winner, and explains why it fits your person.",
    icon: Gavel,
  },
] as const;

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative overflow-hidden bg-bg py-16 text-snow-50 sm:py-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_50%_0%,rgba(31,122,77,0.2),transparent_65%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute left-0 top-24 h-px w-full bg-[linear-gradient(90deg,transparent,rgba(232,199,102,0.2),transparent)]" aria-hidden="true" />

      <Container className="relative">
        <Reveal>
          <SectionHeading
            eyebrow="How it works"
            title="From gift panic to perfect pick"
            description="A little context in. A thoughtful verdict out."
            align="center"
          />
        </Reveal>

        <div className="relative mt-14">
          <div className="pointer-events-none absolute left-6 top-0 hidden h-full w-px bg-[linear-gradient(180deg,rgba(232,199,102,0.55),rgba(232,199,102,0.08))] lg:left-0 lg:top-8 lg:block lg:h-px lg:w-full lg:bg-[linear-gradient(90deg,rgba(232,199,102,0.0),rgba(232,199,102,0.45),rgba(232,199,102,0.0))]" aria-hidden="true" />
          <div className="grid gap-8 lg:grid-cols-3 lg:gap-10">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.number} delay={index * 0.08}>
                  <div className="relative flex gap-5 lg:flex-col lg:gap-0">
                    <div className="relative shrink-0">
                      <div className="flex size-12 items-center justify-center rounded-full border border-gold-400/35 bg-[rgba(248,246,238,0.08)] text-gold-400 shadow-[0_8px_24px_rgba(0,0,0,0.16)] backdrop-blur-sm lg:mb-7">
                        <Icon className="size-5" aria-hidden="true" />
                      </div>
                      {index < steps.length - 1 ? (
                        <div className="absolute left-1/2 top-12 h-[calc(100%+0.5rem)] w-px -translate-x-1/2 bg-gold-400/20 lg:hidden" aria-hidden="true" />
                      ) : null}
                    </div>

                    <div className="pb-2 lg:pb-0">
                      <p className="font-accent text-2xl text-gold-400">{step.number}</p>
                      <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-snow-50 sm:text-[1.7rem]">
                        {step.title}
                      </h3>
                      <p className="mt-3 max-w-sm text-base leading-7 text-text-muted">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}

