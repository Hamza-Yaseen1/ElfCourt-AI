# PROJECT.md — ElfCourt AI

## Overview

**ElfCourt AI** is a Christmas-themed AI gift finder. A user describes a recipient (name, interests, budget), and the app convenes a playful "Elf Court": three elves with clashing personalities debate the best gift ideas before **Santa** delivers the final verdict and a short reason.

It is built as a single-page experience for the **AI Sprouts Winter Hackathon** and is optimized for a fast, memorable live demo: one form, one AI call, one animated debate, one decisive answer.

- **Goal:** turn "I don't know what to buy" into a delightful 30-second story.
- **Audience:** gift-givers who want thoughtful, budget-aware ideas without research fatigue.
- **Tone:** warm, funny, festive — never gimmicky at the cost of usability.
- **Deadline:** **14 December 2026, 06:00 PKT**.

## The experience

1. **Brief the court.** The user enters a recipient name, interests, a budget range, and optional notes.
2. **The court deliberates.** `POST /api/gifts` validates the brief, calls Groq once, and returns structured gift ideas plus each elf's argument.
3. **The debate plays out.** The UI reveals Oliver (Practical), Rosie (Sentimental), and Ziggy (Chaotic) one at a time with their case and favored gift.
4. **Santa rules.** Santa picks a winner, names a runner-up, and gives a one-to-three sentence reason.
5. **The user leaves with a plan.** The winning gift, price estimate, and why-it-fits are shown clearly, with a way to run the court again.

## Core features (must-have)

- **Recipient form** with client-side validation (React Hook Form + Zod): name, interests, budget range, optional relationship/notes.
- **AI gift generation** through a server-only Groq call with JSON mode and a strict response contract.
- **Structured, validated output** (Zod) — no free-text parsing in the UI.
- **Three distinct elf personalities** with different priorities, voices, and favored gifts.
- **Santa verdict** with winner, runner-up, and a short reason.
- **Animated court sequence** (Framer Motion) that respects `prefers-reduced-motion`.
- **Clear states:** idle, submitting, debating, verdict, empty/error, rate-limited, and retry.
- **Responsive festive UI** at 360 px (mobile) and 1280 px (desktop).
- **Accessible by default:** labelled inputs, keyboard support, visible focus, `aria-live` debate/verdict announcements, AA contrast.
- **Deployable to Vercel** with `GROQ_API_KEY` set server-side.

## Stretch goals (only after the golden path is solid)

- Shareable result card (image or link) for social.
- "Run the court again" with a fresh temperature/seed feel.
- Save recent verdicts to `localStorage` (no personal data leaves the device).
- Multi-currency display and budget presets.
- Streaming the debate as token-by-token text.
- Optional sound cues (muted by default) and confetti on verdict.
- Themed gift images (generated or curated) with graceful fallbacks.
- Light/dark festive themes and a simple i18n pass.

## Technology stack

| Layer | Technology | Notes |
| --- | --- | --- |
| Framework | Next.js **16.5.1** (App Router, Turbopack) | Cache Components + Partial Prefetching enabled |
| UI runtime | React **19.3.1** | Server Components by default |
| Language | TypeScript (strict) | No `any`, no `@ts-ignore` |
| Styling | Tailwind CSS **v4.3.3** | CSS-first tokens in `globals.css` |
| Components | shadcn/ui | Primitives generated into `src/components/ui` |
| Motion | Framer Motion | Client components only |
| State | Zustand | Client-side court phase and results |
| Forms | React Hook Form + Zod | Shared schemas where practical |
| AI | Groq SDK | Server-side only, JSON mode |
| Deploy | Vercel | Serverless route handler |

> **Version note:** the original brief said Next.js 15, but the scaffold is Next.js **16.5.1** with `cacheComponents` and `partialPrefetching`. All work follows Next 16 conventions. Do not downgrade.

## Folder structure (target)

```text
elfcourt-ai/
├─ AGENTS.md                 # agent contract (Next managed blocks preserved)
├─ PROJECT.md                # this file
├─ TASKS.md                  # ordered work plan
├─ DESIGN.md                 # palette, typography, characters, motion
├─ API.md                    # /api/gifts contract
├─ CHANGELOG.md              # append-only history of important changes
├─ opencode.jsonc            # OpenCode project configuration
├─ next.config.ts            # cacheComponents + partialPrefetching + turbopack
├─ src/
│  ├─ app/
│  │  ├─ api/gifts/route.ts  # POST endpoint (server)
│  │  ├─ layout.tsx          # fonts, metadata, shell
│  │  ├─ page.tsx            # landing + form + court
│  │  └─ globals.css         # Tailwind import + design tokens
│  ├─ components/
│  │  ├─ gift-form.tsx       # client
│  │  ├─ elf-card.tsx        # client
│  │  ├─ debate-stage.tsx    # client
│  │  ├─ santa-verdict.tsx   # client
│  │  ├─ snowfall.tsx        # client, perf-safe
│  │  └─ ui/                 # shadcn/ui primitives
│  ├─ lib/
│  │  ├─ schemas.ts          # Zod request + AI response schemas
│  │  ├─ prompts.ts          # server-only prompt builders
│  │  ├─ groq.ts             # server-only client + parser
│  │  ├─ rate-limit.ts       # server-only limiter
│  │  └─ utils.ts            # cn() and pure helpers
│  ├─ stores/
│  │  └─ court-store.ts      # client phase + results
│  └─ hooks/
│     └─ use-debate-sequence.ts
└─ public/                   # static assets
```

## Key decisions

1. **One AI call, one clear contract.** The route handler asks Groq for gifts, elf arguments, and Santa's pick in a single JSON response. This keeps latency and cost low and makes the demo deterministic enough to rehearse.
2. **The server owns the secret.** The browser only talks to `/api/gifts`. `GROQ_API_KEY` never leaves the server, and no server-only module is imported into client code.
3. **Validate both boundaries.** Zod validates the incoming request and the AI response. Invalid model output triggers one retry, then a typed `502` — the UI never renders unvalidated data.
4. **Explicit court state machine.** Zustand tracks `idle → submitting → debating → verdict` plus the active speaker. Animation follows state, so the sequence is reproducible and testable rather than ad-hoc timers.
5. **Character first, chrome second.** Oliver, Rosie, and Ziggy have distinct voices, colors, and priorities; Santa is short and authoritative. Personality lives in prompts and design tokens, not scattered copy.
6. **Accessible motion.** Debate reveals use `transform`/`opacity`, a short stagger, and an instant/fade fallback when reduced motion is requested. `aria-live` announces the debate and verdict.
7. **No database in this build.** Recipient data is personal and unnecessary to persist. The app is stateless server-side; rate limiting is in-memory per instance, with a note to use a shared store if traffic grows.
8. **Small, shippable scope.** Must-haves first; stretch goals only after the golden path (form → AI → debate → verdict → retry) is polished and deployed.

## Non-goals

- User accounts, auth, saved profiles, or payments.
- Browsing a real product catalog or guaranteeing live prices/availability.
- Multi-page navigation, CMS, analytics, or a database.
- A custom design system beyond the Tailwind tokens and shadcn primitives.

## Success criteria

- A first-time user can submit the form and see a verdict in under ~15 seconds on a warm connection.
- The three elves read as clearly different people; Santa's reason clearly justifies the pick.
- Errors (bad input, rate limit, upstream failure) show a friendly message and a retry path.
- The experience works at 360 px and 1280 px, by keyboard, and with reduced motion.
- `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass; the Vercel deployment is live before the deadline.
