# Crystal People Lite — Technical overview

## Architecture

```
Browser (React)
   │  talks only to our own server
   ▼
Next.js 16 on Vercel ── proxy.ts: cookie check, redirect by role
   │  Server Components + Server Actions
   ├──► Data access layer (src/lib/server/dal) ──► Supabase Postgres (secret key, server only)
   └──► AI client (src/lib/server/ai) ──► Gemini ─(fails)─► Groq ─(fails)─► plain-code checks
```

- **No keys in the browser.** The Supabase secret key and AI keys are read only in `src/lib/server`, which imports `server-only`, so a client import fails the build.
- **Row Level Security is on with no policies**, and the public key is revoked from both tables. The database is unreachable except through the server.
- **Data access layer.** Every query takes the signed-in viewer and checks access first: employees see only their own reviews; managers see and write only their direct reports, never for a future month. Pages get small typed objects, never raw rows. `npm run dal:smoke` verifies these rules against the real database.
- **Login.** Hardcoded demo users (allowed by the brief) with an encrypted, httpOnly session cookie (iron-session, 8 h). `proxy.ts` redirects by role; pages and actions re-check the session.

## Data model

| Table       | Key columns                                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------------------------- |
| `employees` | `username` (login), `name`, `role`, `department`, `is_manager`, `manager_id`                                        |
| `reviews`   | `employee_id`, `manager_id`, `review_month` (1st of month), three 1–5 scores, `comment`, `created_at`, `updated_at` |
|             | AI: `ai_check` (what the coach showed), `ai_check_status`, `ai_flags_initial`, `ai_growth_steps` (cache)            |

One review per employee per month is enforced by a unique constraint; scores are limited to 1–5 by check constraints. Saving the same month again updates the review.

## How the AI is used

**1. Review Coach (manager, before submit).** Plain code first works out what can be computed: score changes since last month, which scores need a reason (1–2, 5, or a jump of 2+), near-copies of earlier comments (word-pair similarity) and too-short comments. The AI then reads the comment against the scores and returns strict JSON: for each dimension _supports / contradicts / not mentioned_ with a quote, plus vague or personality-based phrases. The server **keeps an AI claim only if its quote is really in the comment**, then combines it with the plain-code findings. The manager sees chips per dimension and a list of issues; clicking one selects the phrase in the text box. The review is never blocked: "Submit anyway" always works, and what happened (`passed`, `edited_after_flags`, `overridden`, `unavailable`) is stored, so the coach's effect can be measured.

**2. Growth Steps (employee).** Turns a comment into up to 3 next-month actions, each with the exact words it came from (unverified steps are dropped). If the comment is too vague, it returns questions to ask the manager instead. Results are cached on the review and cleared when the review changes. The latest review loads automatically; older ones on request, to stay within free quotas.

**Reliability.** One small client calls any OpenAI-compatible `/chat/completions` endpoint with a strict JSON schema and validates the answer with Zod. Gemini is tried first and Groq second, each with a timeout. If both fail, the coach falls back to the plain-code checks and says so, and Growth Steps are hidden. Comment text is wrapped in tags and treated as data in the prompt, and output must match a fixed schema.

**Not AI on purpose.** Trend summaries, "needs attention" flags and last month's asks are plain code: they are numbers or simple text patterns, and AI would only add the risk of being wrong.

## Testing

- 50 unit tests (Vitest) for months, validation, stats, coach checks, quote verification, session tokens and the AI client's fallback logic.
- `npm run check` (lint, typecheck, format, tests) and a production build run in GitHub Actions.
- Scripts against the live services: `db:check`, `dal:smoke`, `ai:check`.

## Running locally

See the [README](../README.md): set `.env.local`, apply the migration, `npm run seed`, `npm run dev`.
