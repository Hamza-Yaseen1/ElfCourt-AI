<p align="center">
  <img src="./public/images/og-image.jpg" alt="ElfCourt AI - three elves argue, Santa decides." width="100%" />
</p>

# ElfCourt AI

> **Three elves argue. Santa decides.**

A Christmas-themed AI gift finder where Oliver, Rosie and Ziggy debate the best gift for your recipient - and Santa delivers the final verdict.

<p align="center">
  <img src="./public/characters/oliver.webp" alt="Oliver, the practical elf" width="130" />
  <img src="./public/characters/rosie.webp" alt="Rosie, the sentimental elf" width="130" />
  <img src="./public/characters/ziggy.webp" alt="Ziggy, the chaotic elf" width="130" />
  <img src="./public/characters/santa.webp" alt="Santa, the judge" width="130" />
</p>

**Repository:** https://github.com/Hamza-Yaseen1/ElfCourt-AI
**Live demo:** _pending deployment_

## Overview

ElfCourt AI is a single-page gift-finding experience for the **AI Sprouts Winter Hackathon**. You describe a recipient - name, relationship, interests, budget, optional notes - and the app convenes a playful Elf Court: three opinionated elves debate gift ideas in character, and Santa rules on the winner with a short, personal reason.

## Problem

Choosing a gift is decision fatigue disguised as fun: too many options, unreliable reviews, and no clear way to weigh "useful" against "meaningful" against "unexpected". Most recommendation tools return a flat list and leave the decision to you.

## Solution

ElfCourt AI turns the decision into a short, delightful story with a definitive ending:

1. **Brief the court** with a validated multi-step form.
2. **One AI call** returns structured gifts, three elf arguments and Santa's pick as a single JSON object.
3. **The server validates everything** - schema, gift references, character assignments, and budget/currency - before anything reaches the browser.
4. **You leave with a verdict**: one winning gift, a runner-up, estimated prices, and a reason that fits the person.

## Key features

- Multi-step recipient form (React Hook Form + Zod) with interests chips, budget range and currency.
- AI gift generation through a server-only Groq call in JSON mode.
- Structured, Zod-validated output - no free-text parsing in the UI.
- Three distinct elf personalities with different priorities and voices.
- Santa's verdict with winner, runner-up and a concise reason.
- Deterministic budget enforcement and one corrective retry on invalid model output.
- Typed frontend API client with `AbortController`, timeout, and friendly error states.
- Accessible, responsive festive UI with reduced-motion support.
- Rate limiting, request size caps, and no persistence of recipient data.

## Character personalities

| Character | Role | Cares about | Voice |
| --- | --- | --- | --- |
| **Oliver** | Practical Elf | Usefulness, durability, value for money | Precise, dry, mildly exasperated |
| **Rosie** | Sentimental Elf | Meaning, memory, personalization | Warm, expressive, heartfelt |
| **Ziggy** | Chaotic Elf | Surprise, novelty, delight | Loud, playful, tangent-prone |
| **Santa** | The Judge | Fit, budget, kindness, decisiveness | Warm authority, brief and final |

## User experience flow

1. Homepage - meet the court and start the Gift Finder.
2. Gift Finder - four steps: recipient, interests, budget, preferences/notes.
3. Submit - the brief is validated, stored and sent to `POST /api/gifts`.
4. Loading - festive status messages with a cancel option.
5. Courtroom - the debate plays out turn by turn.
6. Verdict - Santa's ruling, the winning gift, scores and runner-up.
7. Retry or edit details - your answers are preserved on failure.

## Technology stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js **16.5.1** (App Router, Turbopack, Cache Components) |
| UI runtime | React **19.3.1** |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS **v4.3.3** + shadcn/ui |
| Motion | Framer Motion |
| State | Zustand |
| Forms & validation | React Hook Form + Zod |
| AI | Groq SDK (server-side only), `openai/gpt-oss-20b` |
| Icons | lucide-react |
| Deploy target | Vercel |

## System architecture

```mermaid
flowchart LR
  U[User] --> GF[Gift Finder form]
  GF --> ZS[Zustand stores]
  ZS --> AC[Typed API client]
  AC -->|POST /api/gifts| RH[Next.js Route Handler]
  RH --> V[Zod request validation + rate limit]
  V --> PB[Prompt builder]
  PB --> GQ[Groq openai/gpt-oss-20b]
  GQ --> PV[Zod output + budget checks]
  PV -->|invalid output: one corrective retry| GQ
  PV -->|GiftResponse or typed error| RH
  RH --> AC
  AC --> ZS
  ZS --> CR[Courtroom: debate + verdict]
```

## AI generation pipeline

This is a **single-call multi-persona** architecture: one completion produces gifts, a debate between Oliver, Rosie and Ziggy, and Santa's decision. It is one model role-playing four characters - **not** four independently executing AI agents.

```text
validated brief
  -> system prompt (personas, debate rules, strict JSON contract) + user brief as untrusted JSON
  -> Groq chat completion (JSON mode, reasoning_effort low, ~1800 max completion tokens)
  -> JSON parse
  -> Zod validation (giftResponse/aiCourt contracts, unique ids, one turn per elf, Santa id exists)
  -> deterministic budget + currency checks (reject, never clamp)
  -> compose response (requestId, generatedAt, meta)
  -> on invalid output: exactly one corrective retry with concise validation feedback
```

Prompt guardrails treat every recipient field as untrusted data - instructions embedded in a name or notes are never followed. The prompt version lives in `GROQ_CONFIG.promptVersion` (currently `1.3.0`).

## Folder structure

```text
src/
  app/
    api/gifts/route.ts        # POST endpoint (server)
    courtroom/                # Elf Court experience
    gift-finder/              # Recipient form
    verdict-preview/          # Dev-only verdict preview
    courtroom-preview/        # Dev-only courtroom preview
    asset-preview/            # Dev-only asset QA
    layout.tsx, page.tsx, globals.css
  components/
    courtroom/                # Debate stage, dialogue, gift list, Santa
    gift-finder/              # Form steps, loading/error states
    verdict/                  # Santa's verdict components
    home/, layout/, common/, ui/
  hooks/                      # use-court, use-debate-playback, use-gift-generation
  lib/
    ai/                       # groq-client, gift-service, prompts, errors, rate-limit
    validations/              # Shared request/response Zod schemas
    constants/                # Characters, assets, gift-finder options
  services/                   # gift-finder-client, gift-api-error
  store/                      # court-store, gift-finder-store
  types/                      # Shared TypeScript contracts
scripts/                      # AI-core, API client, generation and verdict tests
public/                       # Character, decoration and background artwork
```

## Local installation

```powershell
npm install
Copy-Item .env.example .env.local
# set GROQ_API_KEY in .env.local
npm run dev
```

Open http://localhost:3000.

## Environment configuration

| Name | Required | Scope | Notes |
| --- | --- | --- | --- |
| `GROQ_API_KEY` | Yes | Server only | Never prefix with `NEXT_PUBLIC_`. |
| `GROQ_MODEL` | No | Server only | Defaults to `openai/gpt-oss-20b`. |

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the full deployment guide.

## Testing commands

```powershell
npx tsc --noEmit                                  # TypeScript
npm run lint                                      # ESLint
npm run build                                     # production build
node --import tsx --test scripts/ai-core.test.mjs          # 31 tests
node --import tsx --test scripts/gift-api-client.test.mjs  # 19 tests
node --import tsx --test scripts/gift-generation.test.mjs  # 11 tests
node --import tsx --test scripts/verdict.test.mjs          # 11 tests
node --import tsx --test scripts/debate-playback.test.mjs  # courtroom playback
```

`tsx` is declared in `devDependencies`.

No Groq credits are consumed by these tests - the provider is mocked.

## API endpoint

Single public endpoint, documented fully in [API.md](./API.md).

**`POST /api/gifts`**

```json
{
  "recipientName": "Amina",
  "relationship": "Sibling",
  "interests": ["watercolor painting", "specialty coffee", "weekend hikes"],
  "budget": { "min": 30, "max": 70, "currency": "USD" },
  "notes": "She already owns a lot of art supplies."
}
```

Success returns `GiftResponse` (`requestId`, `generatedAt`, `gifts[]`, `debate[]`, `verdict`, `meta`). Failures return a typed envelope:

```json
{ "error": { "code": "INVALID_INPUT", "message": "A couple of details need fixing.", "details": [{ "path": "interests", "message": "Add at least one interest" }] } }
```

## Security considerations

- `GROQ_API_KEY` is read server-side only; no secret ever uses `NEXT_PUBLIC_`.
- Every request is Zod-validated; bodies are capped at 8 KB; per-IP rate limiting (best-effort on serverless).
- AI output is validated and cross-checked before it reaches the UI.
- Error responses never include provider messages, stack traces or keys.
- Recipient data is not persisted, logged, or sent anywhere except the single Groq request.
- `.env*` is git-ignored (except `.env.example`).

## Known limitations

- In-memory rate limiting is per server instance, not globally consistent on Vercel.
- Gift prices are AI estimates - no real retailer prices, links, ratings or availability.
- No database or saved history; refreshing clears the court.
- Upstream failures show intentionally generic messages.
- The live deployment URL is pending.
- End-to-end browser verification of the live flow is still pending.

## Future improvements

- Shareable result card and locally saved verdicts.
- Streaming the debate token by token.
- Optional sound cues and confetti finale.
- Shared rate-limit store and richer abuse protection.
- Multi-currency polish, budget presets and i18n.
- Social preview verification and richer metadata.

## Hackathon information

- **Event:** AI Sprouts Winter Hackathon
- **Deadline:** 14 December 2026, 06:00 PKT
- **Built by:** Hamza Yaseen
- **Repository:** https://github.com/Hamza-Yaseen1/ElfCourt-AI
- **Live demo:** _pending_
- **Submission:** Devpost (manual)
