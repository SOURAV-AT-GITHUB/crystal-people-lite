# Crystal People Lite — Technical Docs & User Guide

Monthly performance check-ins for a team of 20: managers score each person 1–5 on Output Quality, Attendance and Teamwork with a comment; employees see their history. AI helps write better reviews and turn them into next steps.

- **Live app:** https://crystal-people-lite-orcin.vercel.app
- **Code:** https://github.com/SOURAV-AT-GITHUB/crystal-people-lite

# Part 1 — User guide

## Signing in

Password for every account: `demo123`. The sign-in page has one-click buttons for the main demo accounts.

| Username | Who                              | Good for                             |
| -------- | -------------------------------- | ------------------------------------ |
| `anita`  | Anita Desai, Operations Manager  | Everything on the manager side       |
| `ravi`   | Ravi Kumar, Cold Room Operator   | Requests carried month to month      |
| `arjun`  | Arjun Mehta, Forklift Operator   | Attendance falling for three months  |
| `sneha`  | Sneha Iyer, Dispatch Coordinator | Vague feedback turned into questions |

Any other employee signs in with their first name in lower case (e.g. `priya`, `karan`).

## Manager

**Team dashboard.** Pick a month with ← →. You see how many people are reviewed, the team average, a **Needs attention** list (any score of 2 or less, or a clear drop) and the team table with **Review** / **Edit** for each person.

**Writing a review.**

1. Click **Review** next to a person. Last month's requests and earlier reviews are shown on the right.
2. Pick a score from 1 to 5 for each area and write a comment (at least 20 characters).
3. Click **Submit review**. The **Review Coach** checks the comment first (a few seconds):
   - If everything is fine, the review is saved straight away.
   - If not, you see what's wrong: a score the comment contradicts, a score with no reason, vague or personal wording, a copied comment, or one of last month's requests not followed up.
4. Fix it, or use the shortcuts: **Change Teamwork to 4** sets the suggested score; **Add this sentence to the comment** adds a sentence with `[blanks]` to fill in; **Show in comment** highlights the phrase. You can't save while a `[blank]` is still there.
5. Or press **Submit anyway**. The manager always has the final say.

**Review Coach this month.** On the dashboard: how many reviews were clear on the first check, improved after feedback, or saved with flags open.

**Scoring consistency.** On the dashboard, click **Check {month}** (needs at least 3 reviews). The AI compares the month's comments and lists the same score given for opposite behaviour, different scores for the same behaviour, and the same score in every area when the comment covers only one. Each card links to the reviews. Try **November 2026**: the demo data has planted cases.

## Employee

- **Summary cards:** latest average and change, strongest area, area to work on.
- **Score trend:** a chart of the three areas by month.
- **Timeline:** every month's scores and the manager's comment, newest first, with what came of last month's requests.
- **Growth Steps:** 2–3 concrete things to do next month, each showing the words of the comment it came from. If the comment is too vague, you get questions to ask your manager instead. The latest month loads by itself; older months have a **Suggest next steps** button.

## A 5-minute tour

1. Sign in as `anita`, open **Ravi Kumar** for December.
2. Give Teamwork **2** and write _"Ravi is a great team player and always helps everyone."_ Submit: see the mismatch, the suggested score and the sentence to fill in.
3. Write a proper comment that mentions the loading sequence from November: see it marked as followed up. Save.
4. Back on the dashboard, press ← to November and click **Check November 2026**.
5. Sign out and sign in as `ravi`: see the chart, the timeline and Growth Steps.

# Part 2 — Technical overview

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

Node 22+: `npm install`, copy `.env.example` to `.env.local` and fill it in, run the SQL migration in Supabase, then `npm run seed` and `npm run dev`. Full steps are in the README.
