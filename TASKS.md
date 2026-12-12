# TASKS.md — ElfCourt AI

Ordered work plan. Respect phase order; pick the next unchecked task unless the user redirects. Update checkboxes as work lands and append a matching `CHANGELOG.md` entry.

**Deadline:** 14 December 2026, 06:00 PKT.
**Progress:** 9/20 (45%) - Steps 00-07 complete; Step 14 backend foundation verified (Groq smoke test). Step 15 not counted as complete yet (awaiting live endpoint confirmation).
**Current focus:** Step 08 - Elf Court experience (frontend). Backend focus: Step 15 AI intelligence (implemented in code, awaiting manual live endpoint test).

---

## Phase 0 â€” Foundation (done)

- [x] Scaffold Next.js 16 App Router + TypeScript in `src/`.
- [x] Enable Tailwind CSS v4 with the Turbopack loader.
- [x] Enable strict TypeScript and `eslint-config-next`.
- [x] Configure `cacheComponents` and `partialPrefetching`.
- [x] Write planning and agent docs: `AGENTS.md`, `PROJECT.md`, `TASKS.md`, `DESIGN.md`, `API.md`, `CHANGELOG.md`.
- [x] Add project-level OpenCode configuration (`opencode.jsonc`).
- [x] Confirm `npm run dev` boots the starter page.

---

## Phase 1 - Dependencies and shell

- [x] Install runtime dependencies: `zustand`, `zod`, `react-hook-form`, `@hookform/resolvers`, `framer-motion`, `groq-sdk`. (Verified in `package.json`; manually installed by user.)
- [x] Shadcn UI configured for Tailwind v4 (`components.json` verified) and `src/lib/utils.ts` exports `cn()`. (Init/config verified; not re-run.)
- [x] UI primitives present in `src/components/ui/`: `badge`, `button`, `card`, `checkbox`, `dialog`, `input`, `label`, `progress`, `select`, `separator`, `skeleton`, `slider`, `sonner`, `textarea`, `tooltip`. (Required set covered; extras also present.)
- [x] Add `.env.example` and local `.env.local` with `GROQ_API_KEY=...`; confirm `.env*` stays git-ignored. (`.env.example` added; `.gitignore` ignores `.env*` but allows `.env.example`; `.env.local` is user-managed and was not read or modified.)
- [ ] Remove unused starter assets/copy from `src/app/page.tsx` and `public/`. (Starter page copy replaced by neutral foundation placeholder; default Next.js SVGs still in `public/`.)
- [x] Set real metadata (title, description, Open Graph) and theme color in `src/app/layout.tsx`. (Favicon set via `src/app/icon.png`; OG image still pending.)
- [x] Add page fonts (display + body) with `next/font` and wire CSS variables (Fraunces, Caveat, Geist).
- [x] Add `src/app/globals.css` design tokens from `DESIGN.md` (`@theme`) and a festive background.
- [ ] Build server-rendered shell: header, tagline, footer, decorative background. (Foundation wrapper/components ready; shell not built.)
- [ ] Optional: add a `typecheck` script (`tsc --noEmit`) to `package.json`.

**Step 04 status:** Architecture/dependencies foundation complete and verified by lint/typecheck.
**Step 05 status:** Visual assets complete (see Step 05 section below). Manual visual inspection passed (user review); lint/typecheck passed; production build not verified.

## Step 05 ? Character Illustrations and Visual Assets (done)

- [x] Inspect original source images (`assets-source/`) for dimensions/transparency before processing.
- [x] Extract 4 characters from `characters.png` (Santa top-left, Oliver top-right, Rosie bottom-left, Ziggy bottom-right) into transparent WebP files.
- [x] Preserve transparency/original quality; no stretching; safe margin cropping (no clipped hats/shoes/accessories reported in manual review).
- [x] Create logo, gift-box, bells, and snowflake WebP assets from `branding.png`.
- [x] Generate favicon (`src/app/icon.png`) from simple gift box and remove conflicting default `src/app/favicon.ico`.
- [x] Optimize `background.png` to `public/images/winter-background.webp` (aspect ratio preserved).
- [x] Centralize asset paths/dimensions/names/alt text in `src/lib/constants/assets.ts`; integrate with character constants/types.
- [x] Create reusable `CharacterImage`, `BrandLogo`, and `DecorativeImage` components (`next/image`, aspect-ratio wrappers, accessible alt/empty decorative alt).
- [x] Add temporary dev-only `/asset-preview` page for visual QA (kept for now).
- [x] Verification: `npx tsc --noEmit` passed; `npm run lint` passed; manual visual inspection passed (user). Production build not run/verified.

## Step 06 - Homepage and Navigation (done)

- [x] Responsive navbar and mobile navigation (sticky frosted nav, hamburger menu).
- [x] Christmas village hero with warmer background, reduced dark overlays, and festive accents.
- [x] Frosted glassmorphism for navbar, mobile nav, character cards, hero speech bubbles.
- [x] Character composition and speech bubbles (desktop grid/scene; bubbles hidden on small screens; no overlap).
- [x] Full-hero snowfall animation (deterministic particles, 56 desktop/28 mobile, negative delays, CSS transform animation, reduced-motion safe).
- [x] Meet the Elves section.
- [x] How It Works section.
- [x] Footer and CTAs.
- [x] Desktop and mobile responsiveness fixes (hero min-height calc, centered mobile hero, clamp typography, no overflow-x-clip masking).
- [x] Typography and background improvements (warm cream winter landscape, deep evergreen headline, cranberry CTA).
- [x] Problems encountered and solutions (fixed character/speech bubble overlap on mobile, hero too tall, background too brown/dark, snowfall not covering full hero).

**Step 06 status:** Homepage and navigation complete; `npx tsc --noEmit`, `npm run lint`, `npm run build` passed; manual testing confirmed by user.

## Step 07 - Gift Finder (done)

- [x] Four-step questionnaire (Recipient, Interests, Budget, Preferences and Review); only the active step renders.
- [x] React Hook Form integration.
- [x] Zod validation (existing `giftRequestSchema`; step-scoped triggers + final full validation).
- [x] Zustand draft management (in-memory draft, step, submittedRequest; reset with confirm).
- [x] Relationship and interest selection (relationship cards; interest chips).
- [x] Custom interest handling (Enter/Add, trim, case-insensitive duplicate prevention, max 8, removable chips).
- [x] Budget slider and currency selection (dual-thumb slider synced with numeric inputs, currency select, live formatted range, USD presets).
- [x] Additional preferences (optional notes, counter, examples).
- [x] Review summary and editing (summary only on Step 4; Edit buttons navigate to the right step; answers preserved).
- [x] TypeScript input/output mismatch fix (form typed as `z.input<typeof giftRequestSchema>`; validated output stored).
- [x] Conditional rendering navigation bug fix (summary no longer shown on Steps 1-3; only active step renders; summary only on Step 4).
- [x] Whitespace regex correction (custom interest trim uses `/\s+/g`).
- [x] Form state preservation (Zustand draft + RHF values synced; Back/Edit keep answers).

**Step 07 status:** Gift Finder complete; `npx tsc --noEmit`, `npm run lint`, `npm run build` passed; manual testing confirmed by user.

---

## Phase 2 â€” Contracts and AI layer

- [x] Define request schema in `src/lib/validations/gift-request.ts` (API-aligned; shared with the form and types).
- [x] Define AI response schemas (`aiCourtSchema`) with cross-field id checks; export inferred types (`src/lib/validations/gift-response.ts`; budget/currency checks added server-side in the service).
- [x] Write `src/lib/ai/prompts.ts`: system prompt, three elf personas, Santa instruction, strict JSON contract, `PROMPT_VERSION` (single-call multi-persona).
- [x] Write `src/lib/ai/groq-client.ts`: lazy client init, JSON-mode call, timeout, bounded retries; invalid-output corrective retry handled once in the service.
- [x] Add `src/lib/ai/rate-limit.ts`: per-IP fixed window with typed result (in-memory; per-instance on serverless).
- [x] Implement `src/app/api/gifts/route.ts`: `POST`, Zod validation, error mapping, `maxDuration = 30`, `Cache-Control: no-store`.
- [x] Add structured, redacted server logging for failures (no prompts, no PII, no keys).
- [x] Verify no `runtime`/`dynamic`/`revalidate` exports were added.
- [ ] Manual test the endpoint (curl/REST/PowerShell) for success, invalid input, and forced failure. (Pending user live test; Groq smoke connectivity test passed.)

**Exit:** `/api/gifts` returns the documented shape for good input and typed errors for bad input. (Implemented; live confirmation pending.)

**Step 14 status (backend foundation):** Verified. Groq SDK wired server-side; `POST /api/gifts` with validation, typed errors, rate limiting, size limits, and no-store; `.env.example` added; Groq smoke test passed (`openai/gpt-oss-20b`, 601 ms, 148 tokens, valid JSON). Full live AI endpoint test is pending the user (Step 15).
**Step 15 status (AI intelligence):** Implemented in code (single-call multi-persona prompts, schema/budget validation, one corrective retry). Not marked complete until the user manually tests the live endpoint.

---

## Phase 3 â€” Form and state

- [ ] Create `src/stores/court-store.ts` with phase (`idle | submitting | debating | verdict | error`), brief, result, error, active speaker, and actions.
- [ ] Build `gift-form.tsx` with React Hook Form + Zod; interests as add/remove chips; budget range control.
- [ ] Wire submit â†’ store â†’ `fetch("/api/gifts")` â†’ phase transitions; abort duplicate submissions.
- [ ] Map API error codes to friendly UI messages with a retry action.
- [ ] Add loading skeleton and disable/announce the submit state.
- [ ] Compose `src/app/page.tsx`: server shell + client form and court container.
- [ ] Confirm the form is keyboard-only usable and announces errors.

**Exit:** submitting a valid brief moves the UI into the debating phase with typed results.

---

## Phase 4 â€” Elf Court experience

- [ ] Build `elf-card.tsx` with per-character tokens, portrait/initials, role label, and favored-gift line.
- [ ] Build `debate-stage.tsx`: reveal Oliver â†’ Rosie â†’ Ziggy, then Santa, driven by store phase.
- [ ] Add `use-debate-sequence.ts` to orchestrate timed beats and active speaker.
- [ ] Build `santa-verdict.tsx`: winner gift, price, why-it-fits, runner-up, and short reason.
- [ ] Show the full gift list with per-elf scores/votes and the winning highlight.
- [ ] Add `snowfall.tsx` as a performance-safe decorative layer (CSS/transform only).
- [ ] Add `aria-live` announcements for each speaker and the verdict.
- [ ] Add reduced-motion fallback (fade/instant) and verify no layout shift.

**Exit:** the full form â†’ debate â†’ verdict story plays smoothly on desktop and mobile.

---

## Phase 5 â€” Polish and QA

- [ ] Verify layouts at 360 px, 768 px, and 1280 px; fix overflow and tap targets.
- [ ] Audit contrast (AA), focus rings, labels, and heading order.
- [ ] Finalize empty, loading, error, rate-limited, and retry states.
- [ ] Add metadata/OG image and confirm favicon renders.
- [ ] Run `npm run lint`, `npx tsc --noEmit`, and `npm run build`; fix all findings.
- [ ] Run a timed demo dry run (target under ~2 minutes) and capture screenshots.
- [ ] Update `TASKS.md` and `CHANGELOG.md`.

**Exit:** production build passes; golden path is polished and rehearsed.

---

## Phase 6 â€” Deploy and submit

- [ ] Push the repo to GitHub without `.env.local`.
- [ ] Import the project into Vercel and set `GROQ_API_KEY` (Production + Preview).
- [ ] Deploy and smoke-test the production URL (success + one error path).
- [ ] Replace `README.md` with a real quickstart, architecture summary, and demo link.
- [ ] Record/upload the demo and submit before **14 Dec 2026, 06:00 PKT**.

**Exit:** live URL, working API key, and submission complete with time to spare.

---

## Cross-cutting checklist

- [ ] No `any`, `@ts-ignore`, or silent `catch` blocks.
- [ ] No server-only import reaches the client bundle.
- [ ] No secrets in git, responses, or logs.
- [ ] Every external boundary (request, AI output) is Zod-validated.
- [ ] Reduced-motion and keyboard paths verified after UI changes.
- [ ] `TASKS.md` checkboxes and `CHANGELOG.md` stay current.



