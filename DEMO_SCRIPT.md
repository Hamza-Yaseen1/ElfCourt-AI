# DEMO_SCRIPT.md - 2-minute ElfCourt AI demo

Presenter: **Hamza Yaseen**
Format: screen recording or live demo during the AI Sprouts Winter Hackathon submission.

Legend: **[VERIFY]** = depends on final browser verification - rehearse and confirm before recording.

## Suggested demonstration recipient

Use this brief (it shows personalization, budget handling and a sentimental angle):

- Recipient: **Amina**
- Relationship: **Sibling**
- Interests: **watercolor painting, specialty coffee, weekend hikes**
- Budget: **$30 - $70 (USD)**
- Notes: **"She already owns a lot of art supplies and loves handwritten notes."**

Keep a second brief ready (e.g. Bilal, Karachi, PKR 2000-8000) in case the first response is weak.

---

## 0:00 - 0:15 - Introduction and problem

**Say:**
"Hi, I'm Hamza. Buying a gift for someone you care about is weirdly hard - you open twenty tabs, read reviews, and still end up guessing. ElfCourt AI turns that into a thirty-second story instead."

**Show:** the ElfCourt AI homepage, brand logo and the three elf characters.

## 0:15 - 0:30 - Explain ElfCourt AI

**Say:**
"You brief the court with a name, interests and a budget. Then three elves with very different priorities argue about the best gift, and Santa delivers the final verdict. One AI call, one clear answer, plenty of attitude."

**Show:** the homepage hero or the Gift Finder intro screen.

## 0:30 - 0:55 - Complete the Gift Finder form

**Say:**
"Let's shop for Amina - my sister. She paints watercolors, drinks too much coffee, hikes on weekends, and I've got thirty to seventy dollars to spend."

**Show:** fill the four steps quickly (recipient, interests, budget, notes), then click **Let the Elves Debate**.

**Tip:** keep typing minimal; use chips where possible.

## 0:55 - 1:20 - Demonstrate the AI elf debate **[VERIFY]**

**Say:**
"While it thinks, Santa is reading the brief and the elves are checking the budget. And here's the fun part - Oliver opens with the practical pick, Rosie pushes back on emotion, and Ziggy goes completely off-script, but they all have to defend a different gift."

**Show:** the loading messages, then the courtroom debate with the elf cards, speaker indicator and typed dialogue.

## 1:20 - 1:40 - Show Santa's verdict **[VERIFY]**

**Say:**
"Then Santa settles it. He names the winner, keeps a runner-up, and explains why - in a way that references Amina, not a generic gift list. Every price is an estimate, and every gift respects the budget."

**Show:** the verdict screen (winner card, reasoning, elf scores, runner-up).

## 1:40 - 1:55 - Technical architecture

**Say:**
"Under the hood it's Next.js 16 and React 19. The browser only talks to one route - `/api/gifts`. The server validates the brief with Zod, rate-limits it, calls Groq's GPT-OSS 20B in JSON mode, then validates the AI output, checks every gift ID and price against the budget, and retries exactly once if the output is invalid. The client is fully typed, cancellable, and never retries an expensive AI request on its own."

**Show:** a quick architecture slide or the README diagram.

## 1:55 - 2:00 - Closing statement

**Say:**
"ElfCourt AI - three elves argue, Santa decides. Give it a recipient and a budget, and leave with a gift you actually feel good about. Thanks for watching!"

**Show:** the verdict again, or the homepage with the logo.

---

## Backup plan if the API fails

1. **Stay calm and show the real error UI:** point out the friendly message, the typed error panel and the **Try Again** button - good error handling is part of the product.
2. **Retry once** if the failure is a timeout or rate limit (wait for the countdown).
3. **Fall back to the mock courtroom** at `/courtroom-preview` in development mode **[VERIFY - dev-only route]** to show the debate and verdict visuals.
4. **Or show the verdict preview** at `/verdict-preview` for the winner/reasoning/score layout.
5. Keep a prerecorded backup clip of a successful run for the worst case.

## Pre-recording checklist

- [ ] `npm run dev` (or the deployed URL) is running and the API key is configured.
- [ ] One warm-up request already sent to reduce cold-start latency.
- [ ] Browser zoom at 100%, 1280x720 or 1920x1080 capture.
- [ ] Notifications muted, no `.env.local` visible on screen.
- [ ] Timer rehearsed to stay under 2 minutes.
- [ ] Backup clip recorded.
