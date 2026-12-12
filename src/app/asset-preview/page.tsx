import Image from "next/image";
import { notFound } from "next/navigation";
import { BrandLogo, CharacterImage, Container, DecorativeImage, SectionHeading } from "@/components/common";
import { BACKGROUND_ASSETS, BRAND_ASSETS, CHARACTER_ASSETS, DECORATIVE_ASSETS } from "@/lib/constants/assets";

const reportRows = [
  { name: "Santa", dimensions: "611 x 657", original: "characters.png (1,849,238 B shared)", optimized: "141,148 B", path: "public/characters/santa.webp" },
  { name: "Oliver", dimensions: "611 x 657", original: "characters.png (1,849,238 B shared)", optimized: "102,730 B", path: "public/characters/oliver.webp" },
  { name: "Rosie", dimensions: "611 x 657", original: "characters.png (1,849,238 B shared)", optimized: "130,530 B", path: "public/characters/rosie.webp" },
  { name: "Ziggy", dimensions: "611 x 657", original: "characters.png (1,849,238 B shared)", optimized: "183,966 B", path: "public/characters/ziggy.webp" },
  { name: "Logo (gavel gift)", dimensions: "613 x 646", original: "branding.png (1,655,794 B shared)", optimized: "124,048 B", path: "public/images/logo.webp" },
  { name: "Gift box (favicon source)", dimensions: "536 x 639", original: "branding.png (1,655,794 B shared)", optimized: "97,566 B", path: "public/images/gift-box.webp" },
  { name: "Bells", dimensions: "592 x 543", original: "branding.png (1,655,794 B shared)", optimized: "140,282 B", path: "public/decorations/bells.webp" },
  { name: "Snowflake", dimensions: "645 x 645", original: "branding.png (1,655,794 B shared)", optimized: "153,222 B", path: "public/decorations/snowflake.webp" },
  { name: "Favicon", dimensions: "512 x 512", original: "gift-box.webp (derived)", optimized: "149,967 B", path: "src/app/icon.png" },
  { name: "Winter background", dimensions: "1672 x 941", original: "2,175,770 B", optimized: "82,744 B", path: "public/images/winter-background.webp" },
] as const;

export default function AssetPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();

  const characters = [CHARACTER_ASSETS.santa, CHARACTER_ASSETS.oliver, CHARACTER_ASSETS.rosie, CHARACTER_ASSETS.ziggy];

  return (
    <main className="min-h-screen bg-bg py-10 text-text sm:py-14">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow="Development only"
          title="Asset preview"
          description="Temporary page for checking transparency, cropping, sizing, and image quality. Not the real homepage."
        />

        <section className="space-y-4">
          <h2 className="font-display text-2xl text-snow-50">Characters</h2>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {characters.map((character) => (
              <div key={character.id} className="surface-card p-4">
                <p className="mb-3 text-sm font-semibold text-gold-400">{character.name}</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-md bg-snow-50 p-3">
                    <CharacterImage character={character} sizes="160px" />
                  </div>
                  <div className="rounded-md bg-evergreen-950 p-3">
                    <CharacterImage character={character} sizes="160px" />
                  </div>
                </div>
                <p className="mt-3 text-xs text-text-muted">{character.width}×{character.height} • {character.src}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="surface-card space-y-4 p-5">
            <h2 className="font-display text-2xl text-snow-50">Logo</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md bg-snow-50 p-4"><BrandLogo className="mx-auto w-28 sm:w-32" sizes="128px" /></div>
              <div className="rounded-md bg-evergreen-950 p-4"><BrandLogo className="mx-auto w-28 sm:w-32" sizes="128px" /></div>
            </div>
            <p className="text-xs text-text-muted">{BRAND_ASSETS.logo.width}×{BRAND_ASSETS.logo.height} • {BRAND_ASSETS.logo.src}</p>
          </div>

          <div className="surface-card space-y-4 p-5">
            <h2 className="font-display text-2xl text-snow-50">Favicon source / gift box</h2>
            <div className="grid grid-cols-2 items-end gap-3">
              <div className="rounded-md bg-snow-50 p-4">
                <div className="relative mx-auto w-24" style={{ aspectRatio: `${BRAND_ASSETS.giftBox.width} / ${BRAND_ASSETS.giftBox.height}` }}>
                  <Image src={BRAND_ASSETS.giftBox.src} alt={BRAND_ASSETS.giftBox.alt} fill className="object-contain" sizes="96px" />
                </div>
              </div>
              <div className="rounded-md bg-evergreen-950 p-4">
                <p className="mb-3 text-xs text-text-muted">App icon (`src/app/icon.png`)</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icon.png" alt="ElfCourt favicon preview" width={64} height={64} className="h-16 w-16 rounded-md border border-border-soft bg-transparent" />
              </div>
            </div>
            <p className="text-xs text-text-muted">Favicon generated from the simple gift box and saved as `src/app/icon.png`.</p>
          </div>
        </section>

        <section className="surface-card space-y-4 p-5">
          <h2 className="font-display text-2xl text-snow-50">Decorations</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-md bg-snow-50 p-4">
              <DecorativeImage asset={DECORATIVE_ASSETS.bells} className="mx-auto w-36" sizes="144px" />
              <p className="mt-3 text-center text-xs text-ink-900/70">Bells ({DECORATIVE_ASSETS.bells.width}×{DECORATIVE_ASSETS.bells.height})</p>
            </div>
            <div className="rounded-md bg-evergreen-950 p-4">
              <DecorativeImage asset={DECORATIVE_ASSETS.snowflake} className="mx-auto w-36" sizes="144px" />
              <p className="mt-3 text-center text-xs text-text-muted">Snowflake ({DECORATIVE_ASSETS.snowflake.width}×{DECORATIVE_ASSETS.snowflake.height})</p>
            </div>
          </div>
        </section>

        <section className="surface-card space-y-4 p-5">
          <h2 className="font-display text-2xl text-snow-50">Background</h2>
          <div className="relative overflow-hidden rounded-lg border border-border" style={{ aspectRatio: `${BACKGROUND_ASSETS.winterCourt.width} / ${BACKGROUND_ASSETS.winterCourt.height}` }}>
            <Image src={BACKGROUND_ASSETS.winterCourt.src} alt={BACKGROUND_ASSETS.winterCourt.alt} fill className="object-cover" sizes="(max-width: 1280px) 100vw, 1200px" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent p-4">
              <p className="text-sm text-snow-50">{BACKGROUND_ASSETS.winterCourt.width}×{BACKGROUND_ASSETS.winterCourt.height} • {BACKGROUND_ASSETS.winterCourt.src}</p>
            </div>
          </div>
        </section>

        <section className="surface-card space-y-4 p-5">
          <h2 className="font-display text-2xl text-snow-50">Asset report</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-text-muted">
                  <th className="py-2 pr-3 font-semibold">Asset</th>
                  <th className="py-2 pr-3 font-semibold">Dimensions</th>
                  <th className="py-2 pr-3 font-semibold">Original size</th>
                  <th className="py-2 pr-3 font-semibold">Optimized size</th>
                  <th className="py-2 font-semibold">Output path</th>
                </tr>
              </thead>
              <tbody>
                {reportRows.map((row) => (
                  <tr key={row.path} className="border-b border-border/60 align-top">
                    <td className="py-2 pr-3 text-snow-50">{row.name}</td>
                    <td className="py-2 pr-3 text-text-muted">{row.dimensions}</td>
                    <td className="py-2 pr-3 text-text-muted">{row.original}</td>
                    <td className="py-2 pr-3 text-text-muted">{row.optimized}</td>
                    <td className="py-2 font-mono text-xs text-text-muted">{row.path}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-text-muted">Original PNGs remain in <span className="font-mono">assets-source/</span>. Optimized assets are served from <span className="font-mono">public/</span>.</p>
        </section>
      </Container>
    </main>
  );
}

