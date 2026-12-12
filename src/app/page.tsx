import { SectionHeading } from "@/components/common/section-heading";
import { PageWrapper } from "@/components/layout/page-wrapper";

export default function Home() {
  return (
    <PageWrapper className="relative overflow-hidden">
      <main className="flex flex-1 flex-col justify-center gap-10">
        <SectionHeading
          eyebrow="ElfCourt AI"
          title="Foundation ready for the court."
          description="The project architecture, design tokens, and shared contracts are in place. The gift finder experience will be built in the next steps."
        />
        <div className="surface-card max-w-2xl p-6 sm:p-8">
          <p className="text-sm leading-6 text-text-muted">
            Next up: visual assets, the gift finder form, the elf debate, and Santa&apos;s verdict.
          </p>
        </div>
      </main>
    </PageWrapper>
  );
}
