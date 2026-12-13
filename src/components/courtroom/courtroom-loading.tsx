import { CharacterImage } from "@/components/common";
import { ELF_CHARACTERS, ELF_ORDER } from "@/lib/constants/characters";
import { CourtroomBackground } from "./courtroom-background";

export function CourtroomLoading({ recipientName }: { recipientName?: string }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-evergreen-950 text-text">
      <CourtroomBackground />
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-5xl items-center px-4 py-10 sm:px-6">
        <section
          role="status"
          aria-live="polite"
          className="w-full rounded-3xl border border-gold-500/25 bg-surface/85 p-6 text-center shadow-2xl backdrop-blur-md sm:p-10"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">Gift Court is in session</p>
          <h1 className="mt-3 font-display text-3xl text-snow-50 sm:text-4xl">The elves are preparing their cases</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-text-muted sm:text-base">
            {recipientName
              ? `Oliver, Rosie, and Ziggy are reviewing the brief for ${recipientName}. Their debate will begin as soon as the recommendations are ready.`
              : "Oliver, Rosie, and Ziggy are reviewing the brief. Their debate will begin as soon as the recommendations are ready."}
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {ELF_ORDER.map((id) => {
              const character = ELF_CHARACTERS[id];
              return (
                <article key={id} className="rounded-2xl border border-border-soft bg-evergreen-950/60 p-4">
                  <CharacterImage
                    character={character.image}
                    className="mx-auto w-28 sm:w-32"
                    sizes="128px"
                  />
                  <p className="mt-2 font-semibold text-snow-50">{character.name}</p>
                  <p className="mt-1 text-sm text-text-muted motion-safe:animate-pulse">Preparing argument…</p>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
