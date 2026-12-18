# Crystal People Lite

Monthly performance check-ins for a team of 20, built for the Crystal Group hiring assignment.

**Live demo:** https://crystal-people-lite-orcin.vercel.app (password `demo123`, e.g. `anita` for the manager view)

- **Managers** score each team member 1–5 on Output Quality, Attendance and Teamwork, and write a comment.
- **Employees** see their score history, a trend chart and every comment in a timeline.
- **AI Review Coach** checks a review _before_ it is saved: does the comment back up the scores? Did it follow up on last month's requests? Is anything vague, copied, or about the person rather than the work? It suggests a fitting score and a sentence to fill in; the manager always has the final say.
- **Scoring consistency** compares a month's reviews across the team: the same score for different evidence, or different scores for the same evidence.
- **Growth Steps** turn a manager's comment into 2–3 concrete things the employee can do next month, each tied to the exact words it came from.

See [docs/TECHNICAL.md](docs/TECHNICAL.md) for the one-page technical overview and [docs/NOTE.md](docs/NOTE.md) for why the AI is used this way.

## Tech stack

- Next.js 16 (App Router, Cache Components) + TypeScript + Tailwind CSS 4
- Supabase (Postgres), accessed only from the server
- Free AI APIs through OpenAI-compatible endpoints: Google Gemini first, Groq as fallback, plain-code checks if both fail
- Recharts for the trend chart, Zod for validation, Vitest for tests

## Getting started

Requirements: Node.js 22+, npm, a Supabase project, and (optionally) free Gemini and Groq API keys.

```bash
npm install
cp .env.example .env.local      # fill in the values
```

1. **Database:** run [`supabase/migrations/20261218000000_init_schema.sql`](supabase/migrations) in the Supabase SQL editor.
2. **Check the connection:** `npm run db:check`
3. **Demo data:** `npm run seed` (1 manager, 20 employees, ~6 months of reviews; safe to re-run, `npm run seed -- --reset` to start over)
4. **AI keys (optional):** `npm run ai:check` lists the models your key can use and pings each provider. Without keys the app still works: the Review Coach falls back to basic checks and Growth Steps are hidden.
5. **Run it:** `npm run dev` and open http://localhost:3000

### Demo logins

Password for everyone: `demo123`

| Username | Who                         | Good for showing                               |
| -------- | --------------------------- | ---------------------------------------------- |
| `anita`  | Anita Desai, manager        | Team dashboard, review form, Review Coach      |
| `ravi`   | Ravi Kumar, cold room       | Asks carried month to month, one contradiction |
| `arjun`  | Arjun Mehta, forklift       | Attendance falling for three months            |
| `sneha`  | Sneha Iyer, dispatch        | Vague comments → questions to ask              |
| `vikram` | Vikram Singh, reefer driver | Copy-pasted comment                            |
| `rahul`  | Rahul Verma, maintenance    | Steady improvement                             |

Every other employee signs in with their first name.

### Try the Review Coach

Sign in as `anita`, open **Ravi Kumar** for the current month and try:

1. Teamwork **2**, comment _"Ravi is a great team player and always helps everyone."_ → flagged as a mismatch and too short.
2. Attendance **2** with no mention of attendance → "no reason given".
3. _"Good month, keep it up."_ → flagged as vague.
4. Fix the comment and submit, or press **Submit anyway**. What happened is saved with the review.

## Scripts

| Command             | What it does                                                   |
| ------------------- | -------------------------------------------------------------- |
| `npm run dev`       | Start the dev server                                           |
| `npm run build`     | Production build                                               |
| `npm run check`     | Lint + typecheck + format check + unit tests (CI runs this)    |
| `npm test`          | Unit tests only                                                |
| `npm run db:check`  | Supabase reachable from the server, blocked for the public key |
| `npm run seed`      | Load demo data                                                 |
| `npm run dal:smoke` | Read-only checks of the data layer and its access rules        |
| `npm run ai:check`  | Check AI keys and models                                       |
| `npm run ai:eval`   | Run fixed test cases through the real AI                       |

## Project structure

```
src/
  app/
    login/              Sign-in page and login/logout actions
    (app)/manager/      Team dashboard and review form (with the Review Coach)
    (app)/employee/     Trend chart, timeline and Growth Steps
  components/           Small shared UI pieces
  lib/                  Shared logic: months, stats, coach checks, validation
  lib/server/           Server only: Supabase client, data access layer, auth, AI
  proxy.ts              Redirects by role before a page renders
supabase/migrations/    SQL schema
scripts/                Seed, connection and smoke-test scripts
```

## Data note

All employees and reviews are made up. Free AI tiers may use prompts to improve their models, so no real personal or HR data should be entered.
