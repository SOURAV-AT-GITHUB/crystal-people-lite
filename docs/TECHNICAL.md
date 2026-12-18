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

**1. Review Coach (manager, before submit).** Plain code first works out what can be computed: score changes, which scores need a reason (1–2, 5, or a jump of 2+), near-copies of earlier comments and too-short comments. One AI call then returns strict JSON:

- for each area, whether the comment _supports_, _contradicts_ or _doesn't mention_ the score, with a quote;
- for a contradiction, the score the comment points to and a sentence frame to explain the gap, with the facts left as `[placeholders]` for the manager;
- vague or personality-based phrases;
- for each request in the previous review ("for next month: agree the loading sequence"), whether the new comment says what came of it.

The server **keeps an AI claim only if its quote is really in the comment**, drops suggested sentences without placeholders (so no invented events reach a review) and refuses to save a comment with an unfilled `[placeholder]`. The manager can apply a suggested score in one click. Saving is never blocked: what happened (`passed`, `edited_after_flags`, `overridden`, `unavailable`) is stored, and the dashboard shows those counts per month, so the coach's effect is measured, not claimed.

**2. Scoring consistency (manager dashboard, on demand).** One call reads the month's reviews and points out the same score for clearly different evidence, different scores for similar evidence, and halo scores. The AI sees refs (E1, E2…), roles, scores and comments, never names; each case is re-checked against the real scores and quotes before it is shown.

**3. Growth Steps (employee).** Turns a comment into up to 3 next-month actions, each tied to the exact words it came from, or questions to ask the manager when the comment is too vague. Cached on the review; the employee timeline also shows which of last month's requests were followed up.

**Reliability.** One small client calls any OpenAI-compatible `/chat/completions` endpoint with a strict JSON schema and Zod validation: Gemini first, Groq second, each with a timeout, then plain-code checks. Comments are wrapped in tags and treated as data in the prompt.

**Not AI on purpose.** Trends, "needs attention", last month's requests and the coach's impact are plain code: they are numbers or simple text patterns.

## Testing

- 67 unit tests (Vitest): months, validation, stats, coach checks, quote and placeholder verification, follow-ups, consistency checks, session tokens, the AI client's fallback.
- `npm run check` (lint, typecheck, format, tests) and a production build run in GitHub Actions.
- Against live services: `db:check`, `dal:smoke`, `ai:check`, and `ai:eval`, which runs fixed cases (including a planted inconsistency) through the real AI.

## Running locally

See the [README](../README.md): set `.env.local`, apply the migration, `npm run seed`, `npm run dev`.
