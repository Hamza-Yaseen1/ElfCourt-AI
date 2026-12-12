import { Reveal } from "@/components/common/reveal";
import { Container, SectionHeading, DecorativeImage } from "@/components/common";
import { ElfCard } from "@/components/home/elf-card";
import { DECORATIVE_ASSETS } from "@/lib/constants/assets";
import { ELF_CHARACTERS, ELF_ORDER } from "@/lib/constants/characters";

const quotes: Record<(typeof ELF_ORDER)[number], string> = {
  oliver: "I believe every gift should solve a problem.",
  rosie: "The best gifts come with a story.",
  ziggy: "If it's predictable, I'm not interested.",
};

export function MeetTheElves() {
  return (
    <section id="meet-the-elves" className="relative overflow-hidden bg-[#f6efe2] py-16 text-ink-900 sm:py-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_15%_10%,rgba(212,175,55,0.12),transparent_60%),radial-gradient(ellipse_40%_40%_at_85%_80%,rgba(20,83,45,0.08),transparent_60%)]" aria-hidden="true" />
      <DecorativeImage asset={DECORATIVE_ASSETS.snowflake} className="pointer-events-none absolute right-[-2rem] top-10 w-28 opacity-20 sm:w-40" sizes="160px" />

      <Container className="relative">
        <Reveal>
          <SectionHeading
            eyebrow="The Gift Court"
            title="Meet the Gift Court"
            description="Three elves. Three wildly different opinions. One very patient Santa."
            align="center"
            tone="light"
          />
        </Reveal>

        <div className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6 lg:gap-8">
          {ELF_ORDER.map((id, index) => (
            <Reveal key={id} delay={index * 0.08}>
              <ElfCard character={ELF_CHARACTERS[id]} quote={quotes[id]} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

