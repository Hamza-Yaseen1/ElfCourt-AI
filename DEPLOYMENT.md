# DEPLOYMENT.md - ElfCourt AI

Practical guide for running, verifying and deploying ElfCourt AI.
All Git operations and Vercel deployments are performed manually by the project owner.

## 1. Prerequisites

- **Node.js >= 20.9.0** (required by Next.js 16; LTS 22 recommended) and npm.
- A **Groq API key** (https://console.groq.com) with access to `openai/gpt-oss-20b`.
- A **Vercel account** for deployment (manual step).
- PowerShell/terminal, and optionally `curl`.

## 2. Local installation

```powershell
npm install
Copy-Item .env.example .env.local
# then edit .env.local and set GROQ_API_KEY (never commit it)
```

`.env.local` is ignored by Git (`.gitignore` ignores `.env*` except `.env.example`).

## 3. Environment variables

| Name | Required | Scope | Notes |
| --- | --- | --- | --- |
| `GROQ_API_KEY` | Yes | Server only | Groq API key. Never prefix with `NEXT_PUBLIC_`. Never logged. |
| `GROQ_MODEL` | No | Server only | Defaults to `openai/gpt-oss-20b` when unset. |
| `SITE_URL` | No | Server only | Public site URL for social metadata, e.g. `https://your-domain.example`. Falls back to Vercel's production URL when available. |

The prompt version is a code constant (`GROQ_CONFIG.promptVersion`), not an environment variable.

## 4. Local development

```powershell
npm run dev
```

Open http://localhost:3000.

Routes:
- `/` - homepage
- `/gift-finder` - recipient form
- `/courtroom` - Elf Court experience
- Development only (return 404 in production): `/courtroom-preview`, `/verdict-preview`, `/asset-preview`

## 5. Build and verification commands

```powershell
npx tsc --noEmit      # TypeScript
npm run lint         # ESLint
npm run build        # production build
npm run start        # serve the production build
```

Automated test suites (no live AI calls):

```powershell
node --import tsx --test scripts/ai-core.test.mjs
node --import tsx --test scripts/gift-api-client.test.mjs
node --import tsx --test scripts/gift-generation.test.mjs
node --import tsx --test scripts/verdict.test.mjs
```

Optional live Groq smoke test (consumes credits; run only when intended):

```powershell
node --env-file=.env.local scripts/smoke-groq.mjs
```

## 6. Vercel deployment (manual)

1. Push the repo to GitHub (project owner performs Git operations).
2. In Vercel: **Add New → Project**, import the repository.
3. Framework preset: **Next.js** (auto-detected). Leave the default build settings.
4. Add environment variables under **Project Settings → Environment Variables**:
   - `GROQ_API_KEY` (Production and Preview, plus Development if used)
   - `GROQ_MODEL` (optional; `openai/gpt-oss-20b`)
5. Deploy. No `vercel.json` is required.

The API route sets `maxDuration = 30`. Confirm the Vercel plan allows a function duration of at least 30 seconds, otherwise the platform cap may cut long generations.

## 7. Groq configuration

- Model: `openai/gpt-oss-20b` (verified working).
- JSON mode is used; the prompt requires a single JSON object.
- Server timeout: 25 s per Groq call; one corrective retry only for invalid model output.
- If `GROQ_MODEL` is changed, choose a model that supports JSON mode and `reasoning_effort`; otherwise Groq may reject the request.

## 8. Post-deployment testing checklist

- [ ] Homepage renders with fonts, images and no console errors.
- [ ] `/gift-finder` completes a valid brief and shows real recommendations.
- [ ] Invalid input returns `400 INVALID_INPUT` with field details.
- [ ] Malformed JSON returns `400 INVALID_JSON`.
- [ ] 11+ requests within a minute return `429 RATE_LIMITED` with `Retry-After`.
- [ ] `/courtroom` renders the Elf Court experience.
- [ ] `/asset-preview`, `/courtroom-preview` and `/verdict-preview` return 404.
- [ ] No `GROQ_API_KEY` appears in the browser bundle or responses (search the deployed JS for `gsk_`).
- [ ] `Cache-Control: no-store` is present on API responses.

Example live check (replace the URL):

```powershell
$body = @{
  recipientName = "Hamza"; relationship = "Friend"
  interests = @("Gaming","Tech")
  budget = @{ min = 50; max = 150; currency = "USD" }
} | ConvertTo-Json -Depth 5
$r = Invoke-WebRequest -Method Post -Uri "https://YOUR-DEPLOYMENT.vercel.app/api/gifts" -ContentType "application/json" -Body $body -UseBasicParsing
$r.StatusCode
[System.Text.Encoding]::UTF8.GetString($r.RawContentStream.ToArray())
```

## 9. Common deployment problems

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `503 CONFIG_ERROR` | `GROQ_API_KEY` missing in the Vercel environment | Add the variable and redeploy |
| `429 RATE_LIMITED` | Per-IP limit (10/min) or Groq account limit | Wait for `Retry-After` seconds and retry |
| `502 UPSTREAM_ERROR` | Groq error or model unavailable | Check model name and Groq status |
| `502 INVALID_MODEL_OUTPUT` | Model output failed validation twice | Retry; if persistent, review the prompt/model |
| `504 UPSTREAM_TIMEOUT` | Groq took longer than the timeout | Retry; check the Vercel duration limit |
| Preview routes show 404 in production | Expected - they are development-only | Use `npm run dev` locally |
| Build fails on Node version | Vercel/local Node older than 20.9 | Set Node.js 20.9+ in project settings |
| Fonts or images fail | Build-time network or missing asset | Ensure `public/` assets are committed and the build has network access |

## 10. Rollback

- **Vercel:** Project → Deployments → open the previous good deployment → **Promote to Production** (or **Instant Rollback**).
- **Git (manual):** redeploy a previous commit/tag; the owner performs checkout/push operations.
- **Environment variables:** restore the previous values in Vercel settings, then redeploy.

## 11. Known limitations

- Rate limiting is in-memory per serverless instance; limits are not globally consistent on Vercel. Use a shared store (e.g. Redis) for stronger protection.
- No database: court state lives in memory only, so a refresh clears results (no personal data is persisted).
- Prices are AI estimates, not live retailer prices; there are no purchasing links.
- One AI call per request with no streaming.
- Upstream failures intentionally show generic messages; details are only in redacted server logs.
- The Open Graph image is configured; `metadataBase` needs `SITE_URL` (or Vercel's production URL) for absolute social URLs.
- `sharp` is a devDependency (works on Vercel; move it to dependencies for self-hosted production).
- `tsx` is declared in `devDependencies`; run `npm install` before the test commands.

## 12. Final manual deployment and Devpost submission checklist

### Before deploying
- [ ] `npx tsc --noEmit`, `npm run lint` and `npm run build` pass.
- [ ] All automated suites pass (`ai-core`, `gift-api-client`, `gift-generation`, `verdict`).
- [ ] `git status` shows no secret files (`.env.local` must never be staged).
- [ ] Groq key is active and the configured model is accessible.

### Deploy (project owner)
- [ ] Push the repository to GitHub.
- [ ] Import the project into Vercel.
- [ ] Set `GROQ_API_KEY` (Production + Preview) and optionally `GROQ_MODEL`.
- [ ] Deploy.
- [ ] Set `SITE_URL` to the production domain and redeploy.
- [ ] Smoke-test the deployed URL: valid request returns recommendations, invalid input returns `400`, rapid repeats return `429`, preview routes return `404`.
- [ ] Confirm the Open Graph image previews correctly.

### Before submitting on Devpost
- [ ] Record the 2-minute demo following `DEMO_SCRIPT.md`.
- [ ] Capture screenshots (homepage, Gift Finder, courtroom debate, Santa's verdict).
- [ ] Fill the Devpost form: project name, tagline, description, built-with technologies, repository URL, live URL and video URL.
- [ ] Review `DEVPOST.md` and remove any claim that is not verified.
- [ ] Submit before **14 Dec 2026, 06:00 PKT**.

### After submitting
- [ ] Keep the submission confirmation.
- [ ] Tag the submitted commit and keep the deployed version frozen.
