# Crystal People Lite

A small internal tool for monthly performance check-ins for a team of 20.

- **Managers** score each team member 1–5 on Output Quality, Attendance and Teamwork, and write a comment.
- **Employees** see their score history and manager feedback as a timeline.
- **AI Review Coach** checks that a review's comment matches its scores, and flags vague or personality-based wording before the review is saved. The manager always keeps the final say.

> Status: early setup. Features land in small PRs (see [Roadmap](#roadmap)).

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router) + TypeScript
- Tailwind CSS 4
- Supabase (Postgres)
- Free AI APIs through OpenAI-compatible endpoints: Google Gemini first, Groq as fallback
- Hosted on Vercel

## Getting started

Requirements: Node.js 20.9 or newer, npm.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000.

## Scripts

| Command                | What it does                                |
| ---------------------- | ------------------------------------------- |
| `npm run dev`          | Start the dev server                        |
| `npm run build`        | Production build                            |
| `npm start`            | Run the production build                    |
| `npm run lint`         | ESLint                                      |
| `npm run typecheck`    | TypeScript check, no output files           |
| `npm run format`       | Format all files with Prettier              |
| `npm run format:check` | Check formatting without changing files     |
| `npm run check`        | Lint + typecheck + format check (run in CI) |

## Environment variables

All variables are server-only and documented in [`.env.example`](.env.example). The browser never receives the Supabase service key or any AI key.

## Project structure

```
src/
  app/          Pages, layouts and API routes (Next.js App Router)
  components/   Shared UI components
  lib/          Server-side code: Supabase client, session, AI client, review checks
supabase/
  migrations/   SQL schema
scripts/        Seed and maintenance scripts
```

Folders are added as each PR needs them.

## Roadmap

1. Project setup ← _this PR_
2. Database schema
3. Seed data (20 employees, ~6 months of reviews)
4. Data layer
5. Hardcoded login with role-based pages
6. Manager dashboard
7. Review form
8. Employee timeline
9. AI client (Gemini → Groq → rules fallback)
10. AI Review Coach: server
11. AI Review Coach: UI
12. Growth Steps for employees
13. Polish, deploy and docs

## Data note

The app only uses made-up demo employees. Free AI tiers may use prompts to improve their models, so no real personal or HR data should be entered.
