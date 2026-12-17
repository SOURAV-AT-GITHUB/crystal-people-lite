# Why the AI works this way, and what I'd do next

## Why

A performance tool is only as good as what the manager writes. Writing 20 reviews in one sitting, comments drift away from the scores ("great team player" next to a Teamwork 2), turn vague ("good month, keep it up"), or get copied from last month. Every view after that, including the employee's timeline, inherits the problem. So I put the AI at the point where the data is created: a **Review Coach** that checks the comment against the scores before it is saved.

I chose this over "AI writes the review" or a chatbot because:

- **It does something plain code can't.** Reading free text against numbers needs a language model. Anything that _can_ be computed (score changes, copy-paste, trends, who needs attention) is computed, not guessed.
- **It can be checked.** Every AI claim must quote the manager's exact words, and the server drops any claim whose quote isn't there. That removes the most likely kind of made-up feedback.
- **The manager stays the author.** The coach never rewrites anything and never blocks a save. It records whether the manager edited after a flag or submitted anyway, which gives a real measure of whether it helps.
- **It degrades gracefully.** Gemini, then Groq, then plain-code checks. Free-tier limits running out during a demo doesn't break the app.

On the employee side, **Growth Steps** answer the question a score can't: "what do I actually do next month?" They use the same quote rule, and when the comment is too vague they suggest questions to ask the manager instead of inventing advice. That also points back at the coach's purpose: better input gives better output.

## With more time

- Real authentication (Supabase Auth with per-user RLS) instead of demo logins.
- Manager sign-off on Growth Steps before the employee sees them.
- Team-level calibration once there is enough history: the same score meaning the same thing across reviewers.
- A small evaluation set of real-world-style comments to measure the coach's precision, and to tune the prompt and thresholds against it.
- An audit log of review edits, and a paid AI tier with a no-training guarantee before any real HR data goes in.
