# TASKS.md - ElfCourt AI

Ordered work plan. Respect phase order; pick the next unchecked task unless the user redirects. Update checkboxes as work lands and append a matching `CHANGELOG.md` entry.

**Deadline:** 14 December 2026, 06:00 PKT.
**Implementation progress:** 15/20 steps - 75% (Steps 01-12 and 14-16 implemented).
**Current focus:** Step 13 - regression testing in progress (Session 1).
**Verification status:** Step 16 end-to-end browser verification pending; Step 19 production testing pending.
**Deployment status:** Step 18 preparation completed - actual Vercel deployment pending (manual by owner).

---

## Step 01 - Project planning (done)

- [x] Write planning and agent docs: `AGENTS.md`, `PROJECT.md`, `TASKS.md`, `DESIGN.md`, `API.md`, `CHANGELOG.md`.
- [x] Confirm `npm run dev` boots the starter page.

---

## Step 02 - Next.js initialization (done)

- [x] Scaffold Next.js 16 App Router + TypeScript in `src/`.
- [x] Enable Tailwind CSS v4 with the Turbopack loader.
- [x] Enable strict TypeScript and `eslint-config-next`.
- [x] Configure `cacheComponents` and `partialPrefetching`.

---

## Step 03 - OpenCode configuration (done)

- [x] Add project-level OpenCode configuration (`opencode.jsonc`).

---

## Step 04 - Architecture and dependencies (done)

- [x] Install runtime dependencies: `zustand`, `zod`, `react-hook-form`, `@hookform/resolvers`, `framer-motion`, `groq-sdk`. (Verified in `package.json`; manually installed by user.)
- [x] Shadcn UI configured for Tailwind v4 (`components.json` verified) and `src/lib/utils.ts` exports `cn()`. (Init/config verified; not re-run.)
- [x] UI primitives present in `src/components/ui/`: `badge`, `button`, `card`, `checkbox`, `dialog`, `input`, `label`, `progress`, `select`, `separator`, `skeleton`, `slider`, `sonner`, `textarea`, `tooltip`.
- [x] Add `.env.example` and local `.env.local` with `GROQ_API_KEY=...`; confirm `.env*` stays git-ignored.
- [ ] Remove unused starter assets/copy from `src/app/page.tsx` and `public/`.
- [x] Set real metadata (title, description, Open Graph) and theme color in `src/app/layout.tsx`.
- [x] Add page fonts (display + body) with `next/font` and wire CSS variables (Fraunces, Caveat, Geist).
- [x] Add `src/app/globals.css` design tokens from `DESIGN.md` (`@theme`) and a festive background.
- [ ] Build server-rendered shell: header, tagline, footer, decorative background.
- [ ] Optional: add a `typecheck` script (`tsc --noEmit`) to `package.json`.

---

## Step 05 - Visual assets (done)

- [x] Inspect original source images (`assets-source/`) for dimensions/transparency before processing.
- [x] Extract 4 characters from `characters.png` (Santa top-left, Oliver top-right, Rosie bottom-left, Ziggy bottom-right) into transparent WebP files.
- [x] Preserve transparency/original quality; no stretching; safe margin cropping (no clipped hats/shoes/accessories reported in manual review).
- [x] Create logo, gift-box, bells, and snowflake WebP assets from `branding.png`.
- [x] Generate favicon (`src/app/icon.png`) from simple gift box and remove conflicting default `src/app/favicon.ico`.
- [x] Optimize `background.png` to `public/images/winter-background.webp` (aspect ratio preserved).
- [x] Centralize asset paths/dimensions/names/alt text in `src/lib/constants/assets.ts`; integrate with character constants/types.
- [x] Create reusable `CharacterImage`, `BrandLogo`, and `DecorativeImage` components.
- [x] Add temporary dev-only `/asset-preview` page for visual QA (kept for now).

---

## Step 06 - Homepage and navigation (done)

- [x] Responsive navbar and mobile navigation.
- [x] Christmas village hero with warmer background, reduced dark overlays, and festive accents.
- [x] Frosted glassmorphism for navbar, mobile nav, character cards, hero speech bubbles.
- [x] Character composition and speech bubbles (desktop grid/scene; bubbles hidden on small screens; no overlap).
- [x] Full-hero snowfall animation (deterministic particles, 56 desktop/28 mobile, negative delays, CSS transform animation, reduced-motion safe).
- [x] Meet the Elves section.
- [x] How It Works section.
- [x] Footer and CTAs.
- [x] Desktop and mobile responsiveness fixes.
- [x] Typography and background improvements.
- [x] Problems encountered and solutions.

---

## Step 07 - Gift Finder (done)

- [x] Four-step questionnaire (Recipient, Interests, Budget, Preferences and Review); only the active step renders.
- [x] React Hook Form integration.
- [x] Zod validation (existing `giftRequestSchema`; step-scoped triggers + final full validation).
- [x] Zustand draft management.
- [x] Relationship and interest selection.
- [x] Custom interest handling.
- [x] Budget slider and currency selection.
- [x] Additional preferences.
- [x] Review summary and editing.
- [x] TypeScript input/output mismatch fix.
- [x] Conditional rendering navigation bug fix.
- [x] Whitespace regex correction.
- [x] Form state preservation.

---

## Step 08 - Testing and Git checkpoint (done)

- [x] Frontend and backend checkpoint.
- [x] Git credential protection verified.
- [x] `.env.local` correctly ignored.
- [x] Git working tree clean immediately after commit.
- [x] Commit ID: `b0a3655`.
- [x] Branch: `master`.
- [x] Repository: https://github.com/Hamza-Yaseen1/ElfCourt-AI.git.
- [x] Previously verified frontend lint, typecheck, production build and user-confirmed manual testing.

---

## Step 09 - Application state and mock data (done)

- [x] Create `src/store/court-store.ts` with phase (`idle | collecting | ready | loading | debating | verdict | error`), recipient draft, validated submitted request, gift response, debate index, Santa verdict, loading status, error state, and actions (start generation, set validated results, advance debate, replay debate, show verdict, handle errors, retry, clear results, start new search).
- [x] Create one realistic development fixture using the verified live API example (Mechanical Keyboard, Arduino Starter Kit, Portable 1TB SSD) and validate it with the existing `giftResponseSchema`.
- [x] Create a typed frontend service interface for later `POST /api/gifts` communication (no live integration yet).
- [x] Prepare selectors/hooks for current debate turn, Santa verdict, and winning gift; guard invalid debate indexes.
- [x] Keep existing four-step form working and Zustand draft functional.
- [x] Ensure reset clears previous application data and missing information cannot crash the app.

---

## Step 10 - Elf courtroom UI (implemented)

- [x] Illustrated courtroom background and responsive courtroom layout.
- [x] Santa's judge position with wooden bench.
- [x] Parchment dialogue panel.
- [x] Three interactive elf character cards with active-speaker highlighting.
- [x] Gift recommendation details and full gift list with elf scores.
- [x] Development-only courtroom preview (`/courtroom-preview`).

**Verification:** final visual regression pass is part of Step 13 (in progress).

---

## Step 11 - Animated elf debate (implemented)

- [x] Custom debate playback hook (`src/hooks/use-debate-playback.ts`).
- [x] Automatic sequential dialogue with typewriter animation.
- [x] Pause, resume, next, skip and replay controls.
- [x] Timer cleanup and Zustand synchronization.
- [x] Automatic verdict transition.
- [x] Reduced-motion support.

**Verification:** no dedicated playback test suite yet; regression testing in Step 13.

---

## Step 12 - Santa's verdict (implemented + integrated)

- [x] Verdict component library (`src/components/verdict/`): winner gift, price, why-it-fits, runner-up, and short reason.
- [x] Elf score indicators, celebration animation, clipboard/Web Share, replay/edit/new-search callbacks.
- [x] Visual refinements (gold frame, glow, larger Santa, animated scores, button contrast).
- [x] Courtroom integration (Session 1) and development-only `/verdict-preview`.

**Verification:** typecheck/lint and 11 verdict logic tests passed; browser visual checks pending.

---

## Step 13 - Frontend testing (in progress)

- [ ] Verify layouts at 360 px, 768 px, and 1280 px; fix overflow and tap targets.
- [ ] Audit contrast (AA), focus rings, labels, and heading order.
- [ ] Finalize empty, loading, error, rate-limited, and retry states.
- [ ] Add metadata/OG image and confirm favicon renders.
- [ ] Run `npm run lint`, `npx tsc --noEmit`, and `npm run build`; fix all findings.
- [ ] Run a timed demo dry run (target under ~2 minutes) and capture screenshots.
- [ ] Update `TASKS.md` and `CHANGELOG.md`.

---

## Step 14 - Backend (done)

- [x] Define request schema in `src/lib/validations/gift-request.ts` (API-aligned; shared with the form and types).
- [x] Define AI response schemas (`aiCourtSchema`) with cross-field id checks; export inferred types (`src/lib/validations/gift-response.ts`; budget/currency checks added server-side in the service).
- [x] Write `src/lib/ai/prompts.ts`: system prompt, three elf personas, Santa instruction, strict JSON contract, `PROMPT_VERSION` (single-call multi-persona).
- [x] Write `src/lib/ai/groq-client.ts`: lazy client init, JSON-mode call, timeout, bounded retries; invalid-output corrective retry handled once in the service.
- [x] Add `src/lib/ai/rate-limit.ts`: per-IP fixed window, typed result (in-memory; per-instance on serverless).
- [x] Implement `src/app/api/gifts/route.ts`: `POST`, Zod validation, error mapping, `maxDuration = 30`, `Cache-Control: no-store`.
- [x] Add structured, redacted server logging for failures (no prompts, no PII, no keys).
- [x] Verify no `runtime`/`dynamic`/`revalidate` exports were added.
- [x] Manual test the endpoint (success, invalid input, forced failure).

---

## Step 15 - AI intelligence (done)

- [x] Single-call multi-persona AI architecture.
- [x] Oliver, Rosie and Ziggy personalities.
- [x] Santa's final decision.
- [x] Groq GPT-OSS 20B integration.
- [x] Structured JSON generation.
- [x] Server-side Zod response validation.
- [x] Budget and currency enforcement.
- [x] Gift reference validation.
- [x] Corrective retry mechanism.
- [x] Prompt injection mitigation.
- [x] Local AI-core smoke test.

---

## Step 16 - Live AI integration (in progress)

- [x] Step 16-A: typed frontend API client (`src/services/gift-finder-client.ts`, `gift-api-error.ts`) - `POST /api/gifts`, Zod request/response validation, `AbortController` + 35 s timeout, typed errors, `Retry-After`, no automatic retries. 19/19 API client tests.
- [x] Step 16-B: `use-gift-generation` hook + controller, Gift Finder submission wired to the client, loading/error experiences, cancellation, explicit retry, stale-response protection, and courtroom retry. 11/11 generation controller tests.
- [x] Connect the frontend gift finder to the live `/api/gifts` endpoint; navigate immediately to the courtroom and start the debate when recommendations arrive.
- [ ] Verify the production deployment and live AI responses.

**Verification:** end-to-end browser verification of the live flow is pending.

---

## Step 17 - Enhancements and visual polish (in progress)

- [x] Stronger character personalities (prompt versions 1.2.0/1.3.0).
- [x] More interactive arguments (named rebuttals, distinct favored gifts).
- [x] UTF-8 display verification (explicit charset header; user-confirmed display).
- [x] Additional scenario tests (mocked provider suites).
- [x] Provider failure tests (rate limit, timeout, auth mapping).

Core enhancements have landed; further polish continues.

---

## Step 18 - GitHub and Vercel deployment (preparation complete; deployment pending)

- [x] Production readiness audit and `DEPLOYMENT.md` (Step 18-A).
- [x] `.env.example` verified for server-only Groq variables (optional `SITE_URL` documented later in Step 20-A).
- [x] Credential protection and security review.
- [x] Replace `README.md` with a real quickstart and architecture summary. (Live demo link pending.)
- [ ] Push the repo to GitHub without `.env.local` (manual by owner).
- [ ] Import the project into Vercel and set `GROQ_API_KEY` (Production + Preview) (manual by owner).
- [ ] Deploy and smoke-test the production URL (success + one error path) (manual by owner).

---

## Step 19 - Final testing (pending)

- [ ] Final responsive, accessibility, and reduced-motion verification.
- [ ] Final production build and lint/typecheck confirmation.

---

## Step 20 - Documentation and submission (documentation prepared; submission pending)

- [x] Professional `README.md` (banner, architecture, testing, API, security).
- [x] `DEVPOST.md` submission draft.
- [x] `DEMO_SCRIPT.md` two-minute demonstration script.
- [x] Open Graph image and social metadata.
- [ ] Record/upload the demo and submit before **14 Dec 2026, 06:00 PKT** (manual by owner).

---

## Cross-cutting checklist

- [ ] No `any`, `@ts-ignore`, or silent `catch` blocks.
- [ ] No server-only import reaches the client bundle.
- [ ] No secrets in git, responses, or logs.
- [ ] Every external boundary (request, AI output) is Zod-validated.
- [ ] Reduced-motion and keyboard paths verified after UI changes.
- [ ] `TASKS.md` checkboxes and `CHANGELOG.md` stay current.
