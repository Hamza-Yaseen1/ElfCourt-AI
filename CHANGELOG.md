# CHANGELOG — ElfCourt AI

<!-- Append new entries directly below this comment. Keep newest first. -->

## [Step 16-C - Restore Gift Finder submission flow] - 2026-12-13
### Fixed
- **Gift Finder submit:** the final button saves the validated brief and navigates immediately to `/courtroom`; the court starts the API request on arrival.
- **Processing feedback:** the courtroom immediately shows all three elves preparing their cases, then starts the real debate when recommendations arrive; typed API failures offer retry in the courtroom.
- **Duplicate requests:** a submit lock prevents repeated clicks or Enter presses from starting overlapping generation requests.

### Verification
- Typecheck, lint, and focused generation/API tests run for this fix.

## [Step 20-A - Documentation and submission preparation] - 2026-12-13
### Added
- **`README.md` rewritten** as the project README: tagline, real character artwork, problem/solution, features, personalities, UX flow, stack, Mermaid architecture diagram, single-call multi-persona AI pipeline, folder structure, setup, testing commands, API contract, security, limitations, future work and hackathon details (repo URL; live demo pending).
- **`DEVPOST.md`:** 12-section submission draft (tagline, sub-200-character pitch, inspiration, what it does, how it was built, challenges, accomplishments, learnings, what's next, built-with, suggested description) with an honest unfinished-features section.
- **`DEMO_SCRIPT.md`:** 2-minute demo script for Hamza Yaseen with a say/show timeline, a concrete demo recipient, `[VERIFY]` markers for features still being finalized, and API-failure backup plans.
- **Open Graph image:** `assets-source/og-image.png` (1734x907, source preserved) optimized to `public/images/og-image.jpg` at exactly 1200x630 (JPEG quality 90, 232,947 B) and used as the README banner.

### Notes
- **Social metadata (`src/app/layout.tsx`):** refreshed title and description; Open Graph (title, description, 1200x630 image with alt text, `website` type, site name); Twitter `summary_large_image`; `metadataBase` from optional `SITE_URL` (falls back to Vercel's production URL when present) instead of inventing a domain. `SITE_URL` documented in `.env.example`.
- **Starter asset audit:** `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg` are unreferenced (not deleted without confirmation).
- Technical decision (simple English): the OG image is resized to the standard social-card size with Sharp so links preview correctly; the site URL stays configurable because the final domain is not decided yet.

## [Step 18-A - Production readiness and deployment preparation] - 2026-12-13
### Added
- **`DEPLOYMENT.md`:** prerequisites (Node >= 20.9), install steps, environment variables, local development, build and verification commands, Vercel deployment steps, Groq configuration, post-deployment checklist, common problems, rollback, and known limitations.
- **Production readiness audit:** Next.js 16/Vercel compatibility checked; development-only routes confirmed to return 404 in production; starter SVGs identified as unused; README noted as a starter placeholder at that time.

### Notes
- **Security review (verified):** `GROQ_API_KEY`/`GROQ_MODEL` are read only in the server-side Groq client; no `NEXT_PUBLIC_` secrets; `.env.local` git-ignored; `.env.example` placeholders only; typed error envelope without provider details; Zod input validation, 8 KB body cap, and per-IP rate limiting active; debug logs development-only; no recipient data persisted.
- **Environment verification:** `.env.example` documents the required Groq variables (no extra variables needed at that time).
- **Serverless limitations:** in-memory rate limiting is per instance; no database/persistence; the Vercel function duration must allow the route's 30 s window.
- **Remaining deployment requirements:** set `GROQ_API_KEY`/`GROQ_MODEL` in Vercel, push the repository, deploy, and smoke-test the production URL (manual, owner-handled).

## [Step 16-B - Generation Hook and Gift Finder Submission] - 2026-12-13
### Added
- **`use-gift-generation` hook + framework-free generation controller (`src/hooks/use-gift-generation.ts`):** stores the validated recipient brief, starts generation, calls the typed API client with an `AbortSignal`, stores the validated response in the court store (`setGiftResponse` sets phase `debating` at debate index `0`), tracks loading/error state, cancels unfinished requests, and supports explicit retry.
- **Request identity tracking:** a sequence counter plus abort-previous ensures a stale response can never overwrite a newer request, even when two requests both reached the loading phase.
- **Gift Finder submission integration (`src/components/gift-finder/gift-finder-form.tsx`):** "Let the Elves Debate" validates the full form, preserves answers, stores the brief, calls `giftFinderClient.submitGiftRequest`, shows loading feedback, stores the validated response, and navigates to `/courtroom`. The temporary "Recipient details are ready" placeholder was replaced.
- **Festive loading component (`gift-generation-loading.tsx`):** rotating playful status messages (clearly not real backend stages), existing character illustrations, accessible `role="status"`, cancel button, reduced-motion support, no artificial delay.
- **Error component (`gift-generation-error.tsx`):** typed messaging with Try Again (respects `retryAfterSeconds`), Edit details, and Return to Gift Finder; cancellation returns to the preserved form without an alarming error.
- **Duplicate submission protection:** submit lock + disabled button + the loading panel replacing the form.
- **Tests (`scripts/gift-generation.test.mjs`):** 11 controller/store tests with a mocked API client (success, stale protection, cancellation, timeout, rate-limit metadata, explicit retry recovery, no auto retry, draft preservation, dispose, court-store integration, loading-phase guard).

### Verification (actual)
- `npx tsc --noEmit` passed; `npm run lint` passed.
- AI-core tests 28/28, API client tests 19/19, generation controller tests 11/11 - total 58/58.

### Not yet verified
- Live browser submission, courtroom navigation and rendering, cancellation/error recovery in the browser, mobile layout, and the production build after integration.

### Update - browser failure investigation and reliability fixes
- **Groq invalid JSON error mapping correction:** provider `400` responses with `json_validate_failed` / `failed_generation` are now treated as `INVALID_MODEL_OUTPUT` instead of `UPSTREAM_ERROR`, so the single corrective retry runs instead of showing a generic outage message.
- **Corrective retry handling:** exactly one retry for invalid model output; authentication, rate-limit and timeout errors are never retried.
- **Safe development diagnostics:** development-only logs report attempt number, duration, safe error code/status, and validation issue paths - no recipient data, prompts, keys, or raw provider errors.
- **Improved error button contrast:** Try Again now uses white text on `holly-700` without opacity dimming.
- **Test checkpoint:** 31 AI-core tests, 19 API client tests, 11 generation tests, 11 verdict tests - 72 automated tests passed.
- **Root cause note:** the original browser failure's precise root cause was **not conclusively confirmed** (the JSON-mode `400` mapping was the most plausible cause and is now fixed). End-to-end browser verification remains pending.

## [Step 16-A - Typed Frontend API Client] - 2026-12-13
### Added
- **`GiftFinderClient` implementation (`src/services/gift-finder-client.ts`):** typed `POST /api/gifts` client preserving the existing interface, with optional `signal` and `timeoutMs`. Requests are validated before sending and responses are validated with `giftResponseSchema` (Zod) before returning.
- **Typed errors (`src/services/gift-api-error.ts`):** `GiftApiError` covering server codes (`INVALID_INPUT`, `RATE_LIMITED`, `INVALID_MODEL_OUTPUT`, `UPSTREAM_ERROR`, `UPSTREAM_TIMEOUT`, `CONFIG_ERROR`, `INTERNAL_ERROR`) and client codes (`NETWORK_ERROR`, `REQUEST_TIMEOUT`, `REQUEST_CANCELLED`, `INVALID_RESPONSE`), with friendly user-safe messages, HTTP status mapping, safe field-validation details, and `Retry-After` support.
- **Cancellation/timeout:** `AbortController` with external signal support, 35-second client timeout (aligned with the backend's 30-second execution window plus retry/network headroom), timer/listener cleanup, and distinct cancellation vs timeout vs network errors.
- **No automatic retries:** expensive AI requests are retried only when the UI explicitly asks.
- **Mocked-fetch tests (`scripts/gift-api-client.test.mjs`):** 19/19 passing (method/headers/body, response validation, malformed/empty/invalid responses, HTTP 400/429/500/502/503/504, Retry-After, network failure, timeout, cancellation, pre-aborted signal, no auto retry, Unicode preservation, cleanup).

### Notes
- The client is not connected to UI components in this step.

## [Step 15 - AI Intelligence] - 2026-12-13
### Added
- **Single-call multi-persona AI architecture (`src/lib/ai/prompts.ts`):** One Groq completion returns gifts, three elf arguments, and Santa's decision; Oliver, Rosie, and Ziggy have distinct priorities/voices and Santa gives the final ruling.
- **Groq GPT-OSS 20B integration (`src/lib/ai/groq-client.ts`):** Model `openai/gpt-oss-20b` (verified), JSON mode, timeout, bounded retries, and safe provider error mapping.
- **Structured JSON generation:** The model returns a single JSON object (no markdown fences).
- **Server-side Zod response validation (`src/lib/validations/gift-response.ts`):** `giftResponseSchema` validates requestId, generatedAt, gifts (3–5, unique ids), debate (exactly three elves, each once), santa decision, meta; cross-field id checks (favoredGiftId, santa.giftId, runnerUpId).
- **Budget and currency enforcement:** request budget min/max/currency validated; gift price estimates within budget and currency.
- **Gift reference validation:** every debate favoredGiftId and santa.giftId (and verdict runnerUpId) must reference an existing gift.
- **Corrective retry mechanism:** one retry only for invalid model output; no retry on auth/rate-limit errors.
- **Prompt injection mitigation:** recipient data treated as untrusted JSON data; prompt guards.
- **Local AI-core smoke test (`scripts/smoke-ai-core.mjs`):** passed (prompt/parse/budget checks).

### Actual live API testing
- Recipient: Hamza
- Budget: USD 30–100
- Generated recommendations:
  - Mechanical Keyboard — $75
  - Arduino Starter Kit — $50
  - Portable 1TB SSD — $90
- Winning gift: Arduino Starter Kit
- Model: openai/gpt-oss-20b
- Prompt version: 1.1.0
- Response latency: 971 ms
- Verified:
  - Three personalized recommendations.
  - Three elf arguments.
  - Santa verdict.
  - All prices within budget.
  - Excluded headphones respected.
  - Invalid request returned HTTP 400.

### Prompt version history
- **Prompt version 1.2.0:** Stronger character personalities, contextual arguments, explicit UTF-8 response header, provider mocking, corrective retry regression tests; 21/21 automated tests passed.
  - Verified live test: Model `openai/gpt-oss-20b`, currency USD, latency 1183 ms, UTF-8 displayed correctly.
- **Prompt version 1.3.0:** Realistic recommendation instructions, prevention of artificially reduced price estimates, stronger character interaction, named rebuttals, distinct favored gift validation, region-aware recommendation instructions; 23/23 automated tests passed.
  - Verified live PKR test: Recipient Hamza, budget PKR 3000–10000, latency 1157 ms, three distinct recommendations, three contextual elf arguments, Santa acknowledged the disagreement, prices within numerical budget, UTF-8 displayed correctly.
- **Later dialogue normalization:** Removed redundant leading speaker labels; preserved meaningful character references; revalidated normalized output through Zod; five additional regression tests; final AI test suite: 28/28 passed.

### Notes
- Technical decisions (simple English): the backend asks Groq for everything in one JSON-mode call; the server validates the whole object with Zod before returning it, so the UI can trust the shape.
- Verification (actual): local AI-core smoke test passed; live API test data recorded above (recipient Hamza, budget USD 30–100, winning gift Arduino Starter Kit); prompt version 1.2.0 live test recorded above (USD, 1183 ms); prompt version 1.3.0 live PKR test recorded above (recipient Hamza, budget PKR 3000–10000, 1157 ms); final AI test suite 28/28 passed. Estimated market prices were not independently verified.

## [Step 14 - Backend and Groq API Foundation] - 2026-12-13
### Added
- **Groq SDK server client (`src/lib/ai/groq-client.ts`):** Lazy initialization (no credentials required at build), reads `GROQ_API_KEY` from `process.env`, model from `GROQ_MODEL` with fallback `openai/gpt-oss-20b`, 25s timeout, bounded retries, JSON-object completions (`response_format: { type: "json_object" }`), and safe provider error mapping (no raw SDK errors/keys leaked).
- **Gift service boundary (`src/lib/ai/gift-service.ts`):** Server-side generation pipeline (input validation, prompt build, Groq call, JSON parse, Zod validation, deterministic budget/ID checks, response composition) with one corrective retry only for invalid model output.
- **Prompt builder (`src/lib/ai/prompts.ts`):** Single-call multi-persona system/user prompts (Oliver/Rosie/Ziggy/Santa), strict JSON contract, prompt versioning, and prompt-injection guardrails (recipient data treated as untrusted JSON data).
- **API route (`src/app/api/gifts/route.ts`):** `POST /api/gifts` App Router Route Handler with content-type check, 8 KB request size limit, malformed JSON handling, Zod `safeParse` validation, per-IP rate limiting, consistent JSON errors, and `Cache-Control: no-store`. `maxDuration = 30` set (no runtime/dynamic/revalidate exports).
- **Errors/rate limit (`src/lib/ai/errors.ts`, `src/lib/ai/rate-limit.ts`):** Typed API errors/status mapping and a fixed-window in-memory limiter (10 req/min/IP).
- **Env template:** `.env.example` added with server-only `GROQ_API_KEY` and `GROQ_MODEL=openai/gpt-oss-20b`. `.gitignore` updated to keep ignoring `.env*` while allowing `.env.example`.
- **Smoke test script (`scripts/smoke-groq.mjs`):** Manual local Groq connectivity test (no credentials printed, no public endpoint).

### Notes
- **Verified manual Groq smoke test (user-run):** model `openai/gpt-oss-20b`, connection successful, valid JSON response (`ok:true`), latency 601 ms, total tokens 148, script syntax check passed. This confirms provider connectivity, credentials, and model access only; it does **not** by itself confirm full live `/api/gifts` AI generation.
- **Model decision:** Default/fallback model changed from the unavailable `llama-3.3-70b-versatile` to the verified `openai/gpt-oss-20b`; `process.env.GROQ_MODEL` still takes priority.
- **Security/limits:** credentials server-only; recipient data not logged; request size capped; bounded timeout/retries; the in-memory rate limit is best-effort per serverless instance (not globally consistent).
- **Verification (actual):** `node --import tsx scripts/smoke-ai-core.mjs` passed (local prompt/parse/budget checks). `npm run lint` passed with 1 unrelated frontend warning (`src/components/gift-finder/form-navigation.tsx` unused `step`). `npx tsc --noEmit` fails due to unrelated frontend gift-finder files currently being edited by another session. No live Groq generation call was made by the agent; no build was run.

## [Step 12 - Santa's verdict] - 2026-12-13
### Added
- **Verdict component library (`src/components/verdict/`):** header, winning gift card, Santa's reasoning, elf score breakdown, runner-up card, actions, celebration, empty state, and pure share helpers.
- **Dynamic winning gift resolution** from `response.verdict.giftId` (never the first gift), with estimated price formatting via `Intl.NumberFormat` for USD/EUR/GBP/PKR.
- **Santa's reasoning** section using the real verdict reason.
- **Elf score indicators** with character avatars, accessible progress bars and the actual 0-10 scores from the API.
- **Runner-up recommendation** resolved from `runnerUpId`, hidden gracefully when missing, unresolvable or identical to the winner.
- **Celebration animation:** deterministic one-shot gold confetti (seeded) and a short winning-card reveal; disabled under reduced motion.
- **Clipboard and Web Share support** with a manual-copy fallback, explicit-click sharing, and cancellation treated as a normal outcome.
- **Replay, edit and new-search callbacks** kept free of routing or store mutations.
- **Visual refinements:** larger Santa illustration, antique-gold framed winner card with a subtle glow, prominent price, refined trophy medallion, animated score bars and consistent accessible action buttons.
- **Courtroom integration** of the verdict in the Elf Court experience (Session 1's courtroom), plus a development-only `/verdict-preview` route with normal, long-title, long-reason, PKR, missing runner-up and missing winner variants.

### Notes
- Technical decision: the verdict only renders validated response data; preview variants derive from the existing mock fixture instead of duplicating it.
- Verification: `npx tsc --noEmit` and `npm run lint` passed; 11 verdict logic tests passed. Browser visual checks at all target widths remain pending.

## [Step 11 - Animated elf debate] - 2026-12-13
### Added
- **Custom debate playback hook (`src/hooks/use-debate-playback.ts`).**
- **Automatic sequential dialogue** with typewriter animation (`typewriter-text.tsx`).
- **Pause, resume, next, skip and replay controls.**
- **Timer cleanup** on unmount and phase changes.
- **Reduced-motion support.**
- **Zustand synchronization** with the court store phase and debate index.
- **Automatic verdict transition** when the debate finishes.

### Notes
- Verification: typecheck/lint by Session 1; no dedicated playback test suite exists yet.

## [Step 10 - Elf courtroom UI] - 2026-12-13
### Added
- **Illustrated courtroom background** (`courtroom-background.webp`) with Santa's judge position and wooden bench.
- **Parchment dialogue panel** and three interactive elf character cards with active-speaker highlighting.
- **Gift recommendation details** and the full gift list with per-elf scores.
- **Responsive courtroom redesign.**
- **Development-only courtroom preview** (`/courtroom-preview`).

### Notes
- Verification: typecheck/lint by Session 1; final visual regression is part of Step 13.

## [Step 09 - Application state and mock data] - 2026-12-13
### Added
- **Zustand court store (`src/store/court-store.ts`):** Tracks the court phase (`idle | collecting | ready | loading | debating | verdict | error`), the submitted request, the gift response, the current debate index, and error state. Actions: `setSubmittedRequest`, `startGeneration`, `setGiftResponse`, `advanceDebate`, `replayDebate`, `showVerdict`, `setError`, `retry`, `clearResults`, `startNewSearch`.
- **Phase and transition rules:** `setGiftResponse` is only accepted while phase is `loading` (prevents stale responses); `advanceDebate` moves the index forward through the three debate turns and then moves to the `verdict` phase; `replayDebate` resets the index to 0 and the phase to `debating`; `startNewSearch`/`clearResults` reset the stored data.
- **Validated mock court fixture (`src/store/mock-court-fixture.ts`):** Uses the verified live API example (Mechanical Keyboard $75, Arduino Starter Kit $50, Portable 1TB SSD $90; Santa verdict: Arduino Starter Kit) and is validated with the existing `giftResponseSchema` at module load.
- **Derived selectors and hooks (`src/hooks/use-court.ts`):** `useCurrentDebateTurn`, `useSantaVerdict`, `useWinningGift`; guards for missing response and invalid debate index.
- **Typed frontend service interface (`src/services/gift-finder-client.ts`):** `GiftFinderClient` interface with a stub that throws until live integration is enabled; no fetch and no backend coupling in the frontend.

### Notes
- Technical decisions (simple English): the store is the single source of truth for courtroom state; the phase machine prevents applying a gift response before a generation starts, and advanceDebate drives the debate sequence step by step (Oliver, Rosie, Ziggy) and then hands control to Santa.
- The mock fixture is validated with the same Zod schema as the real API response, so the courtroom UI can be built against real shapes only.
- Verification (actual): TypeScript passed; ESLint passed; production build passed; mock fixture validated; state transitions exercised; replay and reset verified.

## [Step 08 - Testing and Git checkpoint] - 2026-12-13
### Notes
- Frontend and backend checkpoint.
- Git credential protection verified.
- `.env.local` correctly ignored.
- Git working tree clean immediately after commit.
- Commit ID: `b0a3655`.
- Branch: `master`.
- Repository: https://github.com/Hamza-Yaseen1/ElfCourt-AI.git
- Previously verified frontend lint, typecheck, production build and user-confirmed manual testing.
- Do not claim GitHub push (not verified).

## [Step 07 - Gift Finder] - 2026-12-13
### Added
- **Four-step questionnaire (`src/components/gift-finder/gift-finder-form.tsx`):** Step 1 Recipient, Step 2 Interests, Step 3 Budget, Step 4 Preferences and Review; only the active step renders.
- **React Hook Form + Zod integration (`gift-finder-form.tsx`, `src/lib/validations/gift-request.ts`):** step-scoped `trigger()` for advancing, full schema validation on final submit, typed errors under fields, focus on first invalid field.
- **Zustand draft (`src/store/gift-finder-store.ts`):** in-memory step/draft/submittedRequest; draft synced with RHF values; reset with confirm.
- **Recipient step (`recipient-step.tsx`):** recipient name input (60 char limit, live counter) and relationship selection using existing `RELATIONSHIP_OPTIONS` cards with icons.
- **Interests step (`interests-step.tsx`, `interest-chip.tsx`):** suggestion chips, custom interests (Enter/Add, trim, case-insensitive duplicate prevention, max 8, removable chips), validation message for required minimum.
- **Budget step (`budget-step.tsx`):** currency select (USD/EUR/GBP/PKR), dual-thumb slider synced with min/max numeric inputs, live formatted range, quick USD presets.
- **Preferences step (`preferences-step.tsx`):** optional notes textarea with counter (max 500) and example suggestions.
- **Review summary (`gift-summary.tsx`):** shown only on Step 4; rows for recipient, relationship, interests, budget, notes; each row has Edit button navigating to the corresponding step; answers preserved.
- **Form navigation (`form-navigation.tsx`):** Continue/Back are `type="button"`; only the final "Let the Elves Debate" button is `type="submit"`; navigation buttons sit below the active step fields; step changes scroll the form panel into view and focus the step heading.

### Fixed
- **TypeScript input/output mismatch:** form values typed as `z.input<typeof giftRequestSchema>` (currency optional in input due to `.default()`); final submit `safeParse()`s and stores the validated `GiftRequest` output.
- **Conditional rendering navigation bug:** summary was rendered on every step; now only Step 4 renders the summary. Only active step content renders; Continue/Back preserve answers.
- **Whitespace regex correction:** custom-interest trimming used `/s+/g` (missing `\`); corrected to `/\s+/g`.

### Notes
- Technical decisions (simple English): `z.input` is the shape the form holds in memory (before Zod fills in defaults like currency="USD"). `z.output` is the shape after validation. Only the output is stored in the Zustand draft, so the API contract stays exact.
- Step-scoped validation means future steps' empty required fields don't block advancing. Back/Edit keep all entered values because both RHF values and the Zustand draft are synced.
- Verification (actual): `npx tsc --noEmit` passed; `npm run lint` passed; `npm run build` passed. Manual testing confirmed by user (no browser automation run by agent).

## [Step 06 - Homepage and Navigation] - 2026-12-13
### Added
- **Responsive navbar and mobile navigation (`src/components/layout/navbar.tsx`, `src/components/layout/mobile-navigation.tsx`):** sticky frosted glass navbar, desktop links, mobile hamburger with accessible menu.
- **Christmas village hero (`src/components/home/hero-section.tsx`):** winter village background image, lighter overlay gradient, warm cream hero background, responsive typography with `clamp()`, centered mobile hero, reduced vertical padding.
- **Frosted glassmorphism (`hero-characters.tsx`, cards, form panels):** frosted glass styling for character cards and speech bubbles where space allowed.
- **Character composition and speech bubbles (`hero-characters.tsx`):** desktop composition (Santa largest/centered, Oliver/Ziggy/Rosie arranged around), mobile/tablet composition (Santa top, 3-elf grid below), speech bubbles hidden on small screens, desktop bubbles only at `xl` with reduced size/padding.
- **Full-hero snowfall (`src/components/home/snowfall.tsx`, `src/app/globals.css`):** deterministic particle values (no hydration mismatch), 56 desktop/28 mobile flakes, mixed sizes/opacities, gentle horizontal drift, negative animation delays (visible on load), CSS transform animation (no JS loop), overlay covers entire hero section, pointer-events none, reduced-motion safe.
- **Meet the Elves section (`src/components/home/meet-the-elves.tsx`) and How It Works section (`src/components/home/how-it-works.tsx`):** anchor sections with sticky-nav offset.
- **Footer and CTAs (`src/components/layout/footer.tsx`, hero CTAs):** solid evergreen footer, CTA buttons (Find the Perfect Gift, Meet the Elves), link to `/gift-finder`.
- **Desktop and mobile responsiveness fixes:** hero min-height `calc(100svh - navbar height)`, no fixed heights, no `overflow-x-clip` masking, scroll-margin for anchor targets, removed excessive bubbles/overlap on mobile.
- **Typography and background improvements:** restored warm cream winter landscape, reduced excessive dark overlays, deep evergreen headline text on light areas, cranberry primary CTA, gold accents.

### Notes
- Technical decisions (simple English): the hero uses responsive layout first (mobile-first) so small screens get a simple Santa + 3-elf grid; desktop keeps the original scene composition. Snowfall is generated deterministically (same sequence every load) to avoid React hydration mismatches, and animates via CSS.
- Issues encountered/resolved: characters/speech bubbles overlapped on mobile (fixed by separate mobile composition and hiding bubbles below `xl`); hero was too tall (fixed min-height calc, reduced padding); background too brown/dark (fixed with warmer gradient); snowfall didn't cover full hero (rewrote snow layer to cover hero section).
- Verification (actual): `npx tsc --noEmit` passed; `npm run lint` passed; `npm run build` passed; manual testing confirmed by user.

## [Step 05 - Visual Assets] - 2026-12-12
### Added
- **Source illustrations (kept, not deleted):** `assets-source/characters.png` (1254x1254, RGBA), `assets-source/branding.png` (1254x1254, RGBA), `assets-source/background.png` (1672x941, RGB).
- **Character extraction (Sharp):** Cropped 4 transparent character portraits from `characters.png` and exported high-quality WebP assets:
  - `public/characters/santa.webp` (645x643, 141,148 B)
  - `public/characters/oliver.webp` (645x643, 102,730 B)
  - `public/characters/rosie.webp` (645x643, 130,530 B)
  - `public/characters/ziggy.webp` (645x643, 183,966 B)
- **Brand/decor assets:** Extracted from `branding.png`:
  - `public/images/logo.webp` (gavel gift, 645x645, 124,048 B)
  - `public/images/gift-box.webp` (simple gift source, 645x640, 97,566 B)
  - `public/decorations/bells.webp` (645x645, 140,282 B)
  - `public/decorations/snowflake.webp` (645x645, 153,222 B)
- **Favicon:** Generated `src/app/icon.png` (512x512, 149,967 B) from the simple gift box; removed default `src/app/favicon.ico` to avoid conflicting favicon assets.
- **Background optimization:** `public/images/winter-background.webp` (1672x941, 82,744 B) from `background.png` (2,175,770 B).
- **Asset constants:** `src/lib/constants/assets.ts` centralizes asset paths, actual dimensions, character names/IDs, and alt text (decorative assets use empty alt). Wired into `src/lib/constants/characters.ts`, `src/lib/constants/index.ts`, and `src/types/app.ts`.
- **Reusable components:** `src/components/common/character-image.tsx`, `brand-logo.tsx`, `decorative-image.tsx` (+ exports) using `next/image` with fixed aspect-ratio wrappers to prevent layout shift.
- **Dev-only preview:** `src/app/asset-preview/page.tsx` for manual inspection (characters, logo, favicon, decorations, background, light/dark transparency checks, report table). Kept for now; returns `notFound()` in production.

### Notes
- **Image processing:** `sharp` was installed as a devDependency (with user confirmation) for local, repeatable crop/trim/export.
- **Technical decisions (simple English):**
  - Used alpha-bbox cropping with a small safety margin so transparent edges are trimmed but hats/shoes/accessories are not cut.
  - Placed characters on same-size transparent canvases (645x643) so they look consistent side-by-side without stretching.
  - Used WebP for web assets (high quality for alpha art, smaller quality for photo-like background) to reduce download size.
  - Kept `next/image` + aspect-ratio boxes so images load without page jumping.
  - Centralized asset metadata in constants so UI code doesn’t hardcode paths/sizes/alt text.
- **Size result:** Original sources total 5,680,802 B; optimized outputs total 1,306,203 B (~77% smaller combined).
- **Issues encountered/resolved:**
  - `sharp` was missing; installed after user confirmation.
  - Initial build failed because `export const dynamic = "force-static"` is incompatible with `cacheComponents` in Next 16; removed it from the preview page.
  - Snowflake export was initially generated with a hardcoded crop; recomputed from the actual alpha bounding box and replaced.
- **Verification (actual):** `npx tsc --noEmit` passed. `npm run lint` passed. Manual visual inspection passed based on user review. Production build status: not run/verified in this step.

## [Step 04 - Architecture and Dependencies] - 2026-12-12
### Added
- **Dependencies (verified in `package.json`; installed manually by user):**
  - `zustand` — client state store for court phase/results (used in later steps).
  - `zod` — schema validation for form input and AI/API responses.
  - `react-hook-form` — form state/validation wiring (used in later steps).
  - `@hookform/resolvers` — connects Zod schemas to React Hook Form.
  - `framer-motion` — animation for debate/verdict reveals (used in later steps).
  - `groq-sdk` — server-side Groq API client (used in later steps).
  - `lucide-react` — icon library used by UI components.
  - `clsx` + `tailwind-merge` — safe className composition (`cn()` helper).
  - Also present from setup/shadcn: `@base-ui/react`, `class-variance-authority`, `next-themes`, `sonner`, `shadcn`, `tw-animate-css`.
- **Shadcn UI (verified):** `components.json` exists (style `base-nova`, RSC/TS enabled, Tailwind v4 CSS variables, aliases configured). `src/components/ui/` primitives present: `badge`, `button`, `card`, `checkbox`, `dialog`, `input`, `label`, `progress`, `select`, `separator`, `skeleton`, `slider`, `sonner`, `textarea`, `tooltip`.
- **Project architecture (folders):** `src/components/{ui,common,layout,home,gift-finder,debate,verdict}`, `src/lib/{validations,ai,constants}`, `src/store`, `src/hooks`, `src/types`, `public/{images,characters,decorations}`.
- **Typography:** `src/app/layout.tsx` loads Fraunces (`--font-display`), Caveat (`--font-accent`), and existing Geist Sans/Mono via `next/font`; variables wired to layout/body.
- **Color system & tokens:** `src/app/globals.css` defines DESIGN.md festive palette + semantic tokens (`--bg`, `--surface`, `--text`, `--primary`, `--focus`, etc.), Tailwind v4 `@theme` mappings, and shadcn-compatible aliases (`--background`, `--card`, `--radius`, etc.).
- **Global styles:** base background gradient, typography defaults, container/surface helpers, accessible `:focus-visible` ring, selection colors, and `prefers-reduced-motion` fallback.
- **Reusable foundation components:** `src/components/common/container.tsx`, `src/components/common/section-heading.tsx`, `src/components/layout/page-wrapper.tsx` (+ barrel exports).
- **Zod schemas / shared types:** `src/lib/validations/gift-request.ts` and `gift-response.ts` (API-aligned request/response + cross-field checks) with inferred types; shared types in `src/types/*` (`RecipientDetails`, `GiftFinderFormData`, `ElfCharacter`, `ElfArgument`, `GiftRecommendation`, `SantaVerdict`, `GiftFinderResponse`, `ApplicationStep`, `APIError`, etc.).
- **Constants:** `src/lib/constants/*` for elf/Santa character data, relationship/interest/budget/currency options, and app/Groq config.
- **Utilities:** `src/lib/utils.ts` exports `cn()` (clsx + tailwind-merge).
- **Foundation placeholder:** `src/app/page.tsx` replaced starter template with a neutral server-rendered placeholder using the new layout primitives.

### Notes
- Followed `DESIGN.md` as source of truth for fonts/colors (not the fallback palette from the prompt).
- Kept Server Components by default; no AI integration, API routes, gift form, debate, or verdict UI added.
- Technical decision (simple English): schemas are the “single source of truth” and TypeScript types are inferred from them, so the form/API/UI stay in sync and we don’t define the same shape twice.
- Technical decision: semantic/shadcn token aliases were added so future shadcn components and custom components use the same color/radius system.
- **Verification (actual):** `npx tsc --noEmit` passed; `npm run lint` passed. Manual browser/responsive/keyboard/reduced-motion checks were not run by the agent.
- **Issues/notes:** `public/` still contains starter SVG assets (cleanup later). `components.json`/UI primitives were present from manual setup; agent did not reinstall or regenerate them. Step 04 scope complete; no commit/push/deploy performed.

## [Step 03] - 2026-12-12
### Added
- AGENTS.md
- PROJECT.md
- TASKS.md
- DESIGN.md
- API.md
- opencode.jsonc
- CHANGELOG.md

### Notes
- Initial OpenCode configuration and project documentation completed.


