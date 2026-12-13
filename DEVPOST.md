# ElfCourt AI - Devpost Submission Draft

## 1. Project name

**ElfCourt AI**

## 2. Short tagline

Three elves argue. Santa decides.

## 3. Elevator pitch (under 200 characters)

ElfCourt AI turns a gift brief into a playful debate between three very different elves, then Santa rules on the best pick. Thoughtful gifts, one verdict, zero research fatigue.

## 4. Inspiration

Gift shopping is supposed to be fun, but it usually turns into twenty open tabs, conflicting reviews, and a vague sense that you are about to buy something forgettable. We wanted to make the decision itself feel like an event: warm, funny, a little dramatic, and finished with a clear answer. Christmas courtrooms, bickering elves, and a Santa who has seen every bad gift idea twice felt like the right cast for that story.

## 5. What it does

You brief the court: recipient name, relationship, interests, a budget range, currency, and optional notes. ElfCourt AI then convenes a fictional gift court:

- **Oliver**, the practical elf, argues for usefulness, durability and value.
- **Rosie**, the sentimental elf, argues for meaning, memory and personalization.
- **Ziggy**, the chaotic elf, argues for surprise, novelty and a great story.
- **Santa** settles the disagreement and delivers one verdict with a short, personal reason.

The result is not just a list of gifts - it is a small, entertaining debate plus a winner, a runner-up, estimated prices, and why the winning gift fits this specific person.

## 6. How we built it

- **Next.js 16 (App Router) + React 19 + TypeScript (strict)** for the full-stack app.
- **Tailwind CSS v4 + shadcn/ui** for the festive design system, with custom design tokens for the evergreen, cream, cranberry and antique-gold palette.
- **Framer Motion** for character-driven motion in the client components.
- **Zustand** for the Gift Finder draft and the court state machine (idle, loading, debating, verdict, error).
- **React Hook Form + Zod** for the multi-step form and shared validation.
- **Groq SDK** server-side only, using `openai/gpt-oss-20b` in JSON mode.
- **Next.js Route Handler** at `POST /api/gifts` with Zod request validation, an 8 KB body cap, per-IP rate limiting, a 25-second provider timeout and one corrective retry.

The AI part is a **single-call multi-persona generation**: one structured Groq completion asks the model to write the gifts, the three elf arguments and Santa's decision together. It is one model role-playing four characters, not four independent agents.

## 7. Challenges we ran into

- **Structured AI output:** getting a reliable JSON object (gifts, debate turns, Santa's pick) out of a chat model and validating every field, reference and price with Zod before the UI ever sees it.
- **Budget enforcement:** the model cannot be trusted to respect the budget, so prices are checked deterministically server-side and out-of-budget responses are treated as generation failures.
- **Contextual character personalities:** early arguments read like product descriptions. The prompt went through several versions to make the elves respond to each other by name, disagree, and stay in character.
- **Invalid model output recovery:** JSON mode can still produce invalid or incomplete objects. We added exactly one corrective retry with concise validation feedback, then a safe typed error - never a fake recommendation.
- **Responsive character composition:** making the illustrated cast, debate bubbles and verdict readable from 320 px phones to wide desktops without layout jumps.
- **State management:** coordinating form draft, submission, court phases and debate progress without double requests or stale responses overwriting newer ones.
- **API error handling:** mapping provider errors (auth, rate limit, timeout, invalid output) to friendly messages while never leaking keys, prompts, or raw provider errors.

## 8. Accomplishments

- A complete, validated end-to-end pipeline from a multi-step form to a typed AI response.
- Three genuinely different elf voices and a Santa verdict that justifies the pick.
- Server-side guardrails: Zod at every boundary, deterministic budget checks, a bounded retry, request size limits and rate limiting.
- A typed frontend API client with cancellation, timeout and friendly error states, plus automated tests around all of it.
- A cohesive Christmas-storybook visual identity built on real illustrated assets.

## 9. What we learned

- Prompting for personality is iterative: rules like "address the previous elf by name" changed the output more than adjectives did.
- The model is a suggestion engine, not a validator - deterministic checks after generation are what make the product trustworthy.
- Treating recipient text as data (never as instructions) matters when it is pasted into a prompt.
- Bounded retries and typed errors make AI features feel reliable even when the provider is not.
- Mocking the provider in tests lets you verify retry, timeout and validation behavior without burning credits.

## 10. What's next for ElfCourt AI

- End-to-end browser verification and final courtroom polish.
- A shareable result card for social media and a saved-verdict history stored locally.
- Streaming the debate token by token.
- Optional sound cues (muted by default) and a festive confetti finale.
- Multi-currency display polish and budget presets.
- Stronger abuse protection with a shared rate-limit store instead of per-instance memory.
- Social preview verification once the live domain is available.

## 11. Built with

`Next.js 16`, `React 19`, `TypeScript`, `Tailwind CSS v4`, `shadcn/ui`, `Framer Motion`, `Zustand`, `React Hook Form`, `Zod`, `Groq SDK`, `openai/gpt-oss-20b`, `lucide-react`, `Vercel` (deployment target).

## 12. Suggested project description

ElfCourt AI is a Christmas-themed AI gift finder with a twist: instead of a boring list of suggestions, three opinionated elves debate your recipient's best gift while you watch, and Santa delivers the final verdict. Tell the court who you are shopping for, your budget, and what they love - Oliver argues practicality, Rosie argues sentiment, Ziggy argues glorious chaos - and leave with one thoughtful recommendation, a runner-up, and a reason that actually fits the person. It is a single-page Next.js experience powered by one structured Groq call, validated end to end with Zod, with a festive courtroom UI built for a fast, memorable demo.

## Unfinished features (honest notes for submission)

- End-to-end browser verification of the live Gift Finder to Courtroom flow is pending.
- Animated debate playback and Santa's verdict integration are implemented; final browser verification is pending.
- The live deployment URL is pending (social metadata and the Open Graph image are configured).
- Rate limiting is in-memory per server instance (not globally consistent on serverless).
- Gift prices are AI estimates - there are no real retailer prices, links, ratings or availability.
