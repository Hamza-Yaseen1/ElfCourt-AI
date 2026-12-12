# CHANGELOG — ElfCourt AI

<!-- Append new entries directly below this comment. Keep newest first. -->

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
