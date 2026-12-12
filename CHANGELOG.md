# CHANGELOG — ElfCourt AI

<!-- Append new entries directly below this comment. Keep newest first. -->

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
