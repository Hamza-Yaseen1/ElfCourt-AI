# API.md — ElfCourt AI

Contract for the single public endpoint. The browser calls only this route; Groq is never called from the client.

## Endpoint

| Property | Value |
| --- | --- |
| Method | `POST` |
| Path | `/api/gifts` |
| File | `src/app/api/gifts/route.ts` |
| Auth | None (public, rate-limited per IP) |
| Body | `application/json` |
| Success | `200 OK` |
| Failure | Typed JSON error (see below) |

Other methods receive an automatic `405 Method Not Allowed` from Next.js.

> **Next 16 / Cache Components:** `POST` route handlers run at request time. Do **not** add `runtime`, `dynamic`, `revalidate`, or `experimental_ppr` exports. If a hard limit is needed, use `export const maxDuration = 30` (supported).

## Environment and constants

| Name | Scope | Notes |
| --- | --- | --- |
| `GROQ_API_KEY` | server only | Never `NEXT_PUBLIC_`, never logged |
| `GROQ_MODEL` | server only | Default `llama-3.3-70b-versatile` |
| `PROMPT_VERSION` | server only | Bump when prompt text changes |

The model name and prompt version are returned in `meta` for debugging and demo transparency.

## Request body

### Schema (Zod)

```ts
import { z } from "zod";

const currencySchema = z.enum(["USD", "EUR", "GBP", "PKR"]);

export const giftRequestSchema = z
  .object({
    recipientName: z.string().trim().min(1, "Tell us the recipient's name").max(60),
    relationship: z.string().trim().max(40).optional(),
    interests: z
      .array(z.string().trim().min(1).max(40))
      .min(1, "Add at least one interest")
      .max(8, "Up to 8 interests"),
    budget: z
      .object({
        min: z.number().int().nonnegative().max(100_000),
        max: z.number().int().positive().max(100_000),
        currency: currencySchema.default("USD"),
      })
      .refine((b) => b.min <= b.max, {
        message: "Minimum budget must not exceed the maximum",
        path: ["min"],
      }),
    notes: z.string().trim().max(500).optional(),
  })
  .strict();

export type GiftRequest = z.infer<typeof giftRequestSchema>;
```

### Example

```json
{
  "recipientName": "Maya",
  "relationship": "sister",
  "interests": ["watercolor painting", "specialty coffee", "weekend hikes"],
  "budget": { "min": 25, "max": 60, "currency": "USD" },
  "notes": "She already owns a lot of art supplies and prefers practical gifts."
}
```

### Rules

- Trim all strings before validation; reject empty interests.
- Reject unknown top-level fields (`.strict()`).
- Cap `interests` at 8 and `notes` at 500 characters to bound prompt size.
- Treat every field as personal: do not persist or log it.

## Groq request

Single chat completion, JSON mode, bounded output.

```ts
const completion = await groq.chat.completions.create({
  model: process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile",
  temperature: 0.8,
  max_tokens: 1800,
  response_format: { type: "json_object" },
  messages: [
    { role: "system", content: systemPrompt }, // personas + JSON contract
    { role: "user", content: userPrompt },      // validated brief
  ],
});
```

- The prompt must explicitly say: **respond with a single JSON object only, no markdown fences**, and must include the word "JSON" (required by Groq JSON mode).
- Enforce a timeout (e.g. ~25 s) with an `AbortController`/signal. Retry **once** only when JSON parsing or schema validation fails; do not retry on auth or rate-limit errors.
- Never forward the raw provider error to the client.

## AI output contract (what Groq must return)

Groq returns this inner object. The server validates it, then adds `requestId`, `generatedAt`, and `meta`.

```json
{
  "gifts": [
    {
      "id": "gift-1",
      "title": "Insulated pour-over coffee kit",
      "priceEstimate": { "amount": 42, "currency": "USD" },
      "description": "A compact pour-over set with a double-walled carafe for trail-side coffee.",
      "whyItFits": "Combines her two loves: specialty coffee and early trail mornings.",
      "elfScores": { "oliver": 9, "rosie": 6, "ziggy": 4 }
    }
  ],
  "debate": [
    {
      "elf": "oliver",
      "argument": "It is durable, under budget, and ships before Christmas. That is the whole case.",
      "favoredGiftId": "gift-1"
    }
  ],
  "santa": {
    "giftId": "gift-1",
    "reason": "It is practical, personal, and arrives in time. Well argued, Oliver."
  }
}
```

### Constraints the server enforces

- `gifts`: **3–5** items, unique `id`s matching `^gift-[a-z0-9-]+$`.
- `priceEstimate.amount`: non-negative number within a sane ceiling; `currency` from the allowed enum.
- `elfScores`: integers `0–10` for exactly `oliver`, `rosie`, `ziggy`.
- `debate`: exactly the three elves, each once, each with a non-empty argument and a `favoredGiftId` that exists in `gifts`.
- `santa.giftId`: must exist in `gifts`; `santa.reason`: 1–3 sentences, length-capped.
- Reject extra keys where practical; at minimum reject unknown ids and missing fields.

## Response body (200)

```json
{
  "requestId": "5f1c2a9e-8f3b-4f6a-9d21-3c0b7e6a1f42",
  "generatedAt": "2026-12-12T18:04:11.482Z",
  "gifts": [
    {
      "id": "gift-1",
      "title": "Insulated pour-over coffee kit",
      "priceEstimate": { "amount": 42, "currency": "USD" },
      "description": "A compact pour-over set with a double-walled carafe for trail-side coffee.",
      "whyItFits": "Combines her two loves: specialty coffee and early trail mornings.",
      "elfScores": { "oliver": 9, "rosie": 6, "ziggy": 4 }
    },
    {
      "id": "gift-2",
      "title": "Custom watercolor travel journal",
      "priceEstimate": { "amount": 38, "currency": "USD" },
      "description": "A refillable journal with cold-press paper and a hand-painted cover.",
      "whyItFits": "Turns her hikes into paintings she can keep.",
      "elfScores": { "oliver": 7, "rosie": 10, "ziggy": 5 }
    },
    {
      "id": "gift-3",
      "title": "Guided sunrise foraging walk for two",
      "priceEstimate": { "amount": 55, "currency": "USD" },
      "description": "A small-group morning walk with a local guide and coffee at the end.",
      "whyItFits": "An experience she will talk about for months.",
      "elfScores": { "oliver": 4, "rosie": 8, "ziggy": 9 }
    }
  ],
  "debate": [
    {
      "elf": "oliver",
      "argument": "It is durable, under budget, and ships before Christmas. That is the whole case.",
      "favoredGiftId": "gift-1"
    },
    {
      "elf": "rosie",
      "argument": "The journal turns a hike into a memory she can hold. That is the gift.",
      "favoredGiftId": "gift-2"
    },
    {
      "elf": "ziggy",
      "argument": "Hear me out: a sunrise walk with a stranger who knows mushrooms. Unforgettable.",
      "favoredGiftId": "gift-3"
    }
  ],
  "verdict": {
    "giftId": "gift-1",
    "giftTitle": "Insulated pour-over coffee kit",
    "reason": "It is practical, personal, and arrives in time. Well argued, Oliver.",
    "runnerUpId": "gift-2"
  },
  "meta": {
    "model": "llama-3.3-70b-versatile",
    "promptVersion": "1.0.0",
    "latencyMs": 2140
  }
}
```

### TypeScript shape

```ts
type ElfId = "oliver" | "rosie" | "ziggy";
type Currency = "USD" | "EUR" | "GBP" | "PKR";

interface Gift {
  id: string;
  title: string;
  priceEstimate: { amount: number; currency: Currency };
  description: string;
  whyItFits: string;
  elfScores: Record<ElfId, number>;
}

interface DebateTurn {
  elf: ElfId;
  argument: string;
  favoredGiftId: string;
}

interface GiftResponse {
  requestId: string;
  generatedAt: string;
  gifts: Gift[];
  debate: DebateTurn[];
  verdict: {
    giftId: string;
    giftTitle: string;
    reason: string;
    runnerUpId: string;
  };
  meta: { model: string; promptVersion: string; latencyMs: number };
}
```

## Error shape

Every non-2xx response uses this envelope. Never expose provider messages, stack traces, prompts, or keys.

```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "A couple of details need fixing.",
    "details": [
      { "path": "interests", "message": "Add at least one interest" }
    ]
  }
}
```

| Status | Code | When | Client action |
| --- | --- | --- | --- |
| `400` | `INVALID_JSON` | Body is not valid JSON | Fix request |
| `400` | `INVALID_INPUT` | Zod request validation fails | Show field errors |
| `429` | `RATE_LIMITED` | Per-IP limit exceeded | Show retry + `Retry-After` |
| `502` | `INVALID_MODEL_OUTPUT` | AI output fails schema after one retry | Offer retry |
| `502` | `UPSTREAM_ERROR` | Groq returns an error | Offer retry |
| `504` | `UPSTREAM_TIMEOUT` | Timeout exceeded | Offer retry |
| `500` | `CONFIG_ERROR` | Missing/invalid server config | Log redacted; generic message |
| `500` | `INTERNAL_ERROR` | Unexpected server failure | Log redacted; generic message |

Notes:

- `details` is optional and only for user-fixable input errors.
- Map provider `429` to our `RATE_LIMITED` when it reflects the user's traffic; otherwise use `UPSTREAM_ERROR`.
- Include `Retry-After` (seconds) on `429` when known.

## Server pipeline

1. Parse method/body; reject non-JSON with `INVALID_JSON`.
2. Rate-limit by client IP (e.g. 10 requests/minute; in-memory per instance).
3. Validate with `giftRequestSchema`; return `INVALID_INPUT` with flattened issues.
4. Build prompts (`prompts.ts`) and call Groq with JSON mode and a timeout.
5. Parse and validate the AI object with `aiCourtSchema`; retry once on parse/schema failure.
6. Cross-check ids: every `favoredGiftId` and `santa.giftId` exists.
7. Compose the response with `requestId` (`crypto.randomUUID()`), `generatedAt`, and `meta`.
8. Return `Response.json(payload, { status: 200 })`.
9. On failure, log a redacted event (`requestId`, code, latency, model) and return the error envelope.

## Security and privacy

- Recipient details are personal: no database, no analytics payloads, no full-prompt logging.
- The only outbound destination is the single Groq request.
- Keep `GROQ_API_KEY` server-only; redact it from any log.
- Rate-limit and cap input sizes to protect cost and abuse.
- Set `Cache-Control: no-store` on responses if a proxy might cache them.

## curl example

```bash
curl -X POST http://localhost:3000/api/gifts \
  -H "Content-Type: application/json" \
  -d '{
    "recipientName": "Maya",
    "relationship": "sister",
    "interests": ["watercolor painting", "specialty coffee", "weekend hikes"],
    "budget": { "min": 25, "max": 60, "currency": "USD" },
    "notes": "She already owns a lot of art supplies."
  }'
```

## Test checklist

- [ ] Valid request returns 3–5 gifts, 3 debate turns, and a verdict whose id exists.
- [ ] Missing interests / `min > max` returns `400 INVALID_INPUT` with `details`.
- [ ] Malformed JSON returns `400 INVALID_JSON`.
- [ ] Forced model failure returns `502` after one retry, never raw provider text.
- [ ] Repeated calls hit `429 RATE_LIMITED` with `Retry-After`.
- [ ] No `GROQ_API_KEY` in client bundles, responses, or logs.
- [ ] No `runtime`/`dynamic`/`revalidate` exports in the route file.
