# DESIGN.md — ElfCourt AI

A festive, character-driven interface that stays legible and fast. Fun is the hook; clarity is the product.

## Design principles

1. **One job per moment.** Brief the court, watch the debate, read the verdict. Do not stack competing actions.
2. **Character over decoration.** Color, type, and motion identify each elf. Festive chrome supports the story; it never competes with the verdict.
3. **Playful but legible.** Two display faces maximum, short lines, strong hierarchy, AA contrast, no text baked into images.
4. **Motion with meaning.** Animation reveals who is speaking and what was decided. It never delays reading or hides content.
5. **Designed states.** Idle, submitting, debating, verdict, empty, error, and rate-limited states all get intentional UI.
6. **Accessible by default.** Semantic HTML, labelled controls, visible focus, keyboard paths, `aria-live` for the court, reduced-motion fallbacks.
7. **Performance is polish.** Prefer `transform`/`opacity`, CSS snow, lazy heavy pieces, and no infinite loops that tax low-end phones.

## Color palette

### Core

| Token | Hex | Use |
| --- | --- | --- |
| `evergreen-950` | `#04160F` | Deepest background, vignette |
| `evergreen-900` | `#06281C` | Page background |
| `evergreen-800` | `#0B3D2E` | Surfaces / court panel |
| `evergreen-700` | `#14532D` | Raised surfaces, borders |
| `pine-500` | `#1F7A4D` | Primary actions, Oliver accent |
| `holly-700` | `#7F1D1D` | Deep red surfaces |
| `holly-600` | `#B91C1C` | Primary accent, Santa |
| `holly-500` | `#DC2626` | Buttons, highlights |
| `cranberry-500` | `#BE123C` | Rosie accent |
| `gold-500` | `#D4AF37` | Prestige accent, winner ring |
| `gold-400` | `#E8C766` | Gold text on dark, hover |
| `amber-400` | `#F59E0B` | Ziggy accent, warnings |
| `violet-500` | `#7C3AED` | Ziggy chaos accent (sparingly) |
| `snow-50` | `#F8FAFC` | Primary text on dark |
| `ice-100` | `#EEF4F7` | Light surfaces |
| `ink-900` | `#0F172A` | Text on light |
| `slate-500` | `#64748B` | Muted text, Oliver secondary |

### Character accents

| Character | Primary | Secondary | Notes |
| --- | --- | --- | --- |
| Oliver (Practical) | `pine-500` `#1F7A4D` | `slate-500` `#64748B` | Steady, grounded |
| Rosie (Sentimental) | `cranberry-500` `#BE123C` | `holly-600` `#B91C1C` | Warm, heartfelt |
| Ziggy (Chaotic) | `gold-500` `#D4AF37` | `violet-500` `#7C3AED` | Bright, unpredictable |
| Santa (Judge) | `holly-600` `#B91C1C` | `gold-500` `#D4AF37` | Authoritative, festive |

### Contrast rules

- Body text is `snow-50` on `evergreen-900/950`, or `ink-900` on `snow-50/ice-100`. Do not place `holly` text on `evergreen`.
- Use `holly-600` with white text for buttons; verify hover states independently.
- `gold-400` is for large or medium text and accents on dark surfaces, not small body copy on light surfaces.
- Never encode meaning with color alone; pair accents with labels, icons, or shapes.

### Semantic tokens (Tailwind v4 `@theme`)

Prefer these names in components so palettes can evolve in one place.

```css
@theme {
  --color-bg: var(--evergreen-900);
  --color-surface: var(--evergreen-800);
  --color-surface-raised: var(--evergreen-700);
  --color-text: var(--snow-50);
  --color-text-muted: var(--slate-500);
  --color-primary: var(--pine-500);
  --color-primary-foreground: var(--snow-50);
  --color-accent: var(--holly-500);
  --color-accent-foreground: var(--snow-50);
  --color-gold: var(--gold-500);
  --color-focus: var(--gold-400);
  --color-danger: var(--holly-500);
  --color-success: var(--pine-500);

  --color-oliver: var(--pine-500);
  --color-rosie: var(--cranberry-500);
  --color-ziggy: var(--gold-500);
  --color-santa: var(--holly-600);
}
```

## Typography

| Role | Family | Weights | Notes |
| --- | --- | --- | --- |
| Display | **Fraunces** | 600–700 (italic optional) | Headline, Santa verdict; warm editorial character |
| Body / UI | **Geist Sans** (installed) | 400–600 | Forms, body, buttons, labels |
| Accent | **Caveat** | 500–600 | Short elf asides and annotations only |
| Numeric | **Geist Mono** (installed) | 500 | Price estimates and budget readouts |

Load display/accent fonts with `next/font/google` in `layout.tsx` and expose them as CSS variables (`--font-display`, `--font-accent`). Geist Sans/Mono already exist as `--font-geist-sans`/`--font-geist-mono`.

### Scale

| Token | Size / line-height | Use |
| --- | --- | --- |
| `display` | 48 / 56 px | Hero headline (desktop) |
| `h1` | 36 / 44 px | Page title |
| `h2` | 30 / 38 px | Section / verdict title |
| `h3` | 24 / 32 px | Card titles |
| `body` | 16 / 26 px | Default |
| `small` | 14 / 22 px | Labels, metadata |
| `micro` | 12 / 18 px | Tags, captions |

### Rules

- Sentence case for headlines and buttons. Uppercase only for small tracking labels (`text-xs uppercase tracking-[0.16em]`).
- Keep prose to 60–75 characters per line; elf arguments are 1–3 short sentences.
- Use tabular numbers for prices and budget values.
- The accent font never carries critical information (prices, errors, actions).

## Characters

### Oliver — Practical Elf

- **Role:** the voice of value, durability, shipping, and budget discipline.
- **Priorities:** usefulness, safety, reviews, return on spend, "will it arrive before Christmas?"
- **Voice:** precise, dry, faintly exasperated. Short sentences. Names tradeoffs and numbers.
- **Likes:** warranties, tried-and-true items, thoughtful utility.
- **Dislikes:** novelty for its own sake, overspending, fragile gifts.
- **Signature line:** "Let's look at the return on this investment."
- **Color:** `pine-500` + `slate-500`.
- **Motion:** crisp slide-in, ~220 ms, little to no overshoot.

### Rosie — Sentimental Elf

- **Role:** the voice of meaning, memory, and personalization.
- **Priorities:** emotional fit, presentation, keepsakes, the story behind the gift.
- **Voice:** warm, poetic, empathetic. Sensory detail; occasional gentle over-sharing.
- **Likes:** handwritten notes, inside jokes, wrapping, "something they'll keep."
- **Dislikes:** sterile gadgets, thoughtless gift cards.
- **Signature line:** "The best gift is a memory wearing a bow."
- **Color:** `cranberry-500` + `holly-600`.
- **Motion:** soft fade + scale from `0.96`, gentle float.

### Ziggy — Chaotic Elf

- **Role:** the voice of surprise, novelty, and the gloriously unexpected.
- **Priorities:** delight, spectacle, "what if?", the story they'll tell later.
- **Voice:** loud, fast, tangent-prone, meme-adjacent — and occasionally accidentally brilliant.
- **Likes:** weird combinations, experiences, anything with a reveal.
- **Dislikes:** beige, safe, boring.
- **Signature line:** "Hear me out: what if it exploded? Festively."
- **Color:** `gold-500` + `violet-500`.
- **Motion:** spring pop with overshoot, tiny wiggle, brief confetti.

> Ziggy's chaos is whimsical, never mean or unsafe. Rosie is sincere, never saccharine. Oliver is blunt, never cruel.

### Santa — The Judge

- **Role:** decides. Full stop.
- **Priorities:** fit, budget, kindness, decisiveness.
- **Voice:** warm authority; brief and final. One to three sentences, no hedging.
- **Signature line:** "Ho ho ho. Here's my ruling."
- **Color:** `holly-600` + `gold-500`.
- **Motion:** deliberate and weighty, subtle gold glow. No bounce.

## Layout

- **Hero:** short festive headline, one-line explainer, form. No carousel, no competing CTAs.
- **Court (desktop):** three elf columns of equal width; Santa as a full-width banner above or below the row.
- **Court (mobile):** vertical stack in speaking order (Oliver → Rosie → Ziggy → Santa). Reveal one card at a time so the page does not jump.
- **Verdict:** the largest, calmest block on the page. Winner title, price, why-it-fits, runner-up, then "Run the court again."
- **Gift list:** compact cards with title, price, and per-elf scores; the winner gets a gold ring or badge (not color alone).
- **Touch targets:** minimum 44×44 px; inputs full-width on mobile.
- **Max content width:** ~1100 px; court and verdict centered.

## Motion guidelines

### Timing tokens

| Token | Value | Use |
| --- | --- | --- |
| `micro` | 120–180 ms | Hover, press, focus |
| `enter` | 240–320 ms | Cards, form fields |
| `beat` | 500–900 ms | Debate speaker reveal |
| `hold` | ~600 ms | Pause before Santa |
| `verdict` | 400–600 ms | Winner reveal |

### Easing

- Enter: `cubic-bezier(0.16, 1, 0.3, 1)` (ease-out expo).
- Gentle spring: `stiffness: 180`, `damping: 22`.
- Pop spring (Ziggy): `stiffness: 260`, `damping: 18` with slight overshoot.

### Sequence

1. Submit → snow intensifies briefly, form collapses to a summary chip.
2. Cards enter with a 80–120 ms stagger.
3. Oliver speaks → Rosie → Ziggy; each beat moves the active speaker and reveals text.
4. Hold ~600 ms, dim the elves, then Santa's banner glows and the verdict reveals.
5. Winner card lifts slightly; runner-up stays quiet.

### Rules

- Animate `transform` and `opacity`; avoid animating layout, width, or height.
- Use `useReducedMotion()`; when true, replace movement with a quick fade or instant reveal. Disable snow and confetti.
- Do not block input during decorative motion; keep the form and retry usable.
- Cap infinite loops (snow, glow). Pause when the tab is hidden or motion is reduced.
- Never hide the verdict behind an animation that requires waiting; content must be readable immediately after the sequence.
- Keep total choreography under ~6 seconds so the demo stays snappy.

## Component notes

- **Snowfall:** CSS/transform flakes, 20–30 max on mobile; `aria-hidden`; respect reduced motion.
- **Elf card:** role label, portrait/initials, favored gift, and a short argument; accent bar uses the character token.
- **Debate stage:** owns the sequence; announces each speaker via a polite live region.
- **Santa verdict:** uses the display font, gold accent, and a single clear winner; includes runner-up and a "why" line.
- **Gift form:** labelled inputs, inline errors, interest chips, budget range with live value, one primary submit.
