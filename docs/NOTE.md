# Why the AI works this way, and what I'd do next

## Why

A performance tool is only as good as what the manager writes. Writing 20 reviews in one sitting, comments drift away from the scores ("great team player" next to a Teamwork 2), turn vague ("good month, keep it up"), or get copied from last month. Every view after that, including the employee's timeline, inherits the problem. So I put the AI at the point where the data is created: a **Review Coach** that checks the comment against the scores before it is saved.

I chose this over "AI writes the review" or a chatbot because:

- **It does something plain code can't.** Reading free text against numbers needs a language model. Anything that _can_ be computed (score changes, copy-paste, trends, who needs attention) is computed, not guessed.
- **It can be checked.** Every AI claim must quote the manager's exact words, and the server drops any claim whose quote isn't there. That removes the most likely kind of made-up feedback.
- **The manager stays the author.** The coach never rewrites anything and never blocks a save. It records whether the manager edited after a flag or submitted anyway, which gives a real measure of whether it helps.
- **It degrades gracefully.** Gemini, then Groq, then plain-code checks. Free-tier limits running out during a demo doesn't break the app.

Two problems are invisible from inside one review, so the AI also looks across reviews:

- **Across months:** managers ask for things ("agree the loading sequence with dispatch") and never mention them again. The coach checks each request from last month and flags the ones the new comment skips, and the employee sees in their timeline what came of each one.
- **Across the team:** the same score can mean different things for different people. A consistency check compares the month's comments and points out the same score given for opposite evidence, or a halo score. On the demo data it found two people with word-for-word identical comments but different scores, which a manager doing 20 reviews would not spot.

When a score and comment disagree, the coach suggests the score the comment points to and a sentence frame to explain the gap. The facts stay as `[placeholders]` the manager must fill in, so the AI helps with the wording without ever supplying the facts.

On the employee side, **Growth Steps** answer the question a score can't: "what do I actually do next month?" They use the same quote rule, and when the comment is too vague they suggest questions to ask the manager instead of inventing advice. That also points back at the coach's purpose: better input gives better output.

## With more time

- Real authentication (Supabase Auth with per-user RLS) instead of demo logins.
- Manager sign-off on Growth Steps before the employee sees them.
- Calibration across several managers, not just within one manager's team, once there is more than one team.
- A larger evaluation set than `ai:eval`'s fixed cases, built from real-world-style comments, to measure the coach's precision and tune prompts against it.
- An audit log of review edits, and a paid AI tier with a no-training guarantee before any real HR data goes in.
