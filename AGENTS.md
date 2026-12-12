<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# AGENTS.md — ElfCourt AI

You are **OpenCode**, the AI coding agent for **ElfCourt AI**, a Christmas-themed AI gift finder built for the AI Sprouts Winter Hackathon. This file is the contract for how you work in this repository. Read it fully before changing code, then read the version-matched Next.js docs before touching any Next.js API.

> Deadline: **14 December 2026, 06:00 PKT**. Prefer shipping a small, working, polished experience over a large unfinished one.

## 1. Project snapshot

| Area | Choice |
| --- | --- |
| Framework | Next.js **16.5.1** (App Router, Turbopack) |
| UI runtime | React **19.3.1** |
| Language | TypeScript (**strict**) |
| Styling | Tailwind CSS **v4.3.3** (CSS-first) + shadcn/ui |
| Motion | Framer Motion (client components only) |
| State | Zustand |
| Forms & validation | React Hook Form + Zod |
| AI | Groq SDK, **server-side only** |
| Deploy | Vercel |
| Source root | `src/` with alias `@/*` → `src/*` |

The app flow: a user enters a recipient's interests and budget → `POST /api/gifts` → Groq returns structured gift ideas → three elves (Oliver, Rosie, Ziggy) argue → Santa delivers a verdict with a short reason.

## 2. Read the bundled Next.js docs first

This scaffold runs **Next.js 16**, not 15. Conventions differ from older training data.

- Before using a Next.js API, read the relevant guide under `node_modules/next/dist/docs/`.
- This project has `cacheComponents: true` and `partialPrefetching: true` in `next.config.ts`. Consequences:
  - **Do not** export `runtime`, `dynamic`, `revalidate`, or `experimental_ppr` from pages, layouts, or route handlers. They are unsupported or removed under Cache Components.
  - `GET` route handlers prerender when they touch no runtime data; `POST` runs at request time. `POST /api/gifts` must stay dynamic — never try to cache it.
  - If caching is ever needed, use the `use cache` directive plus `cacheLife`/`cacheTag`; never reach for legacy segment configs.
  - `params` and `searchParams` are **Promises** — always `await` them.
  - Prefer generated type helpers (`LayoutProps<"/">`, `PageProps<"/route">`, `RouteContext<"/api/...">`) over hand-written prop types.
- Route handlers use the Web `Request`/`Response` APIs (`export async function POST(request: Request)`).
- `next dev` owns the managed blocks at the top of this file. Never delete them; edit only the content below them.

## 3. Rendering rules

- **Server Components by default.** Pages and layouts are server components unless a browser capability is required.
- Add `"use client"` at the **smallest interactive leaf**, not at page or layout level. Typical client components here: the gift form, motion wrappers, the Elf Court stage, and Zustand consumers.
- Keep client boundaries narrow: pass only the serializable fields a component needs. Render static chrome (header, footer, background) on the server.
- Do not import server-only modules (Groq client, `process.env.GROQ_API_KEY`, prompt builders) into client components. Treat `src/lib/groq.ts` and `src/lib/prompts.ts` as server-only; add `import "server-only"` when practical.
- Context providers and `motion` components are always client components. Mount providers as deep as possible, wrapping only `{ children }`.

## 4. Coding standards

- TypeScript **strict** is non-negotiable. No `any`, no `@ts-ignore`, no non-null assertions to silence real errors. Narrow with Zod or explicit guards.
- Use the `@/` alias for all internal imports. Prefer named exports; the only default exports are Next.js special files (`page.tsx`, `layout.tsx`) and component files that need them.
- Keep components focused (roughly ≤150 lines). Extract logic into hooks/stores and pure helpers into `src/lib/`.
- Validate every external boundary with Zod: request bodies, AI output, URL/search params.
- Write self-documenting code. Add comments only when intent is genuinely non-obvious — never narrate what the code already says.
- No `console.log` in committed code. Server-side failures should be logged as structured, redacted context (no keys, no full prompts, no personal data).
- Handle errors at the boundary: user-readable messages in the UI, typed error codes from the API. Never swallow errors silently.
- Accessibility is part of "done": semantic HTML, labelled inputs, visible focus, keyboard support, `aria-live` for the debate/verdict, and `prefers-reduced-motion` fallbacks.

## 5. Styling rules

- Tailwind is **v4**. There is no `tailwind.config.js`; design tokens live in `src/app/globals.css` via `@theme`.
- Use utility classes and the `cn()` helper from `@/lib/utils` for conditional classes. No ad-hoc CSS files unless a pattern cannot be expressed in utilities.
- Follow `DESIGN.md` for palette, typography, and character styling. Reuse the semantic tokens rather than hard-coding hex values in components.
- Generate shadcn/ui primitives into `src/components/ui/` with the CLI; do not hand-roll dialogs, selects, or other primitives. Customize via tokens/variants, not forks.
- Inline styles are allowed only for dynamic motion values (e.g. Framer Motion `style`), never for static design decisions.

## 6. AI and API rules

- `GROQ_API_KEY` is **server-only**. Never prefix it with `NEXT_PUBLIC_`, never reference it in client code, never log it.
- The browser must only call `/api/gifts`. Never call Groq directly from the client.
- Use Groq JSON mode (`response_format: { type: "json_object" }`) and a prompt that explicitly requests JSON only, with no markdown fences.
- **Validate AI output with Zod before returning it.** If parsing/schema validation fails, retry once, then return a typed `502` error. Cross-check that every referenced gift id exists.
- Enforce a request timeout and a per-IP rate limit. Keep model name and prompt version in constants/env (`GROQ_MODEL`, `PROMPT_VERSION`).
- Never leak provider errors, stack traces, or secrets to the response. Map them to the error shape in `API.md`.
- Treat recipient data as personal: do not persist it (no database in this build), do not log it, and do not send it anywhere except the single Groq request.

## 7. File naming and structure

- Route files are lowercase framework conventions: `page.tsx`, `layout.tsx`, `route.ts`, `loading.tsx`, `error.tsx`, `not-found.tsx`.
- Component files are **kebab-case** (`gift-form.tsx`, `elf-card.tsx`) and export **PascalCase** components (`GiftForm`, `ElfCard`).
- Non-component modules are kebab-case (`rate-limit.ts`, `court-store.ts`). Hooks are `use-*.ts` exporting `useX`.
- Zod schemas end in `Schema`/`SchemaType` (`giftRequestSchema`, `GiftRequest`). Constants are `UPPER_SNAKE_CASE`.

Planned structure:

```text
src/
  app/
    api/gifts/route.ts        # POST endpoint (server)
    layout.tsx                # fonts, metadata, shell
    page.tsx                  # landing + form + court
    globals.css               # Tailwind + design tokens
  components/
    gift-form.tsx             # client: RHF + Zod
    elf-card.tsx              # client: character card
    debate-stage.tsx          # client: sequenced argument reveal
    santa-verdict.tsx         # client: final decision
    snowfall.tsx              # client: decorative, perf-safe
    ui/                       # shadcn/ui primitives
  lib/
    schemas.ts                # request + AI response schemas
    prompts.ts                # server-only prompt builders
    groq.ts                   # server-only Groq client + parser
    rate-limit.ts             # server-only limiter
    utils.ts                  # cn() and small pure helpers
  stores/
    court-store.ts            # client: phase + results
  hooks/
    use-debate-sequence.ts    # client: animation orchestration
```

## 8. What you should do

- Read `PROJECT.md`, `TASKS.md`, `DESIGN.md`, and `API.md` before implementing a feature.
- Pick the next unchecked task in `TASKS.md` (respect phase order); keep the change set small and verifiable.
- Prefer composition over duplication; reuse existing components, tokens, and schemas.
- Test the golden path after each meaningful change: submit a form, receive a verdict, retry an error.
- Update `TASKS.md` checkboxes and append a `CHANGELOG.md` entry whenever you change important files.
- Run `npm run lint` and `npx tsc --noEmit` before declaring work complete; run `npm run build` before deploy-related changes.
- Ask before adding a new dependency, changing the API contract, or altering the design system.

## 9. What you must not do

- Do not downgrade or "fix" Next.js, React, or Tailwind versions. Do not remove `cacheComponents`/`partialPrefetching`.
- Do not delete or rewrite the Next.js managed blocks in this file.
- Do not commit secrets, `.env*` files, or `next-env.d.ts`.
- Do not add `runtime`/`dynamic`/`revalidate` exports, Pages Router APIs, or `getServerSideProps`-style patterns.
- Do not mark whole pages `"use client"`, call Groq from the browser, or import server-only code into client bundles.
- Do not add analytics, auth, a database, or a UI framework rewrite without explicit approval.
- Do not modify `package-lock.json` by hand, reformat unrelated files, or commit unless the user asks.
- Do not remove existing tests, lint rules, or accessibility features to make something pass.

## 10. Verification and definition of done

A change is done when:

1. It matches the relevant task and the contracts in `API.md`/`DESIGN.md`.
2. `npm run lint` passes.
3. `npx tsc --noEmit` passes.
4. The affected flow works in `npm run dev` (at 360 px and 1280 px widths for UI work).
5. Keyboard navigation and reduced-motion behavior still work.
6. `TASKS.md` and `CHANGELOG.md` are updated.

If a check cannot run, say so explicitly instead of claiming success.
