# Why I used AI this way, and what I'd do next

## Why

When I thought about where a tool like this goes wrong, it wasn't the scores. It was the comments. A manager writing 20 reviews in one sitting starts to drift: "great team player" next to a Teamwork score of 2, "good month, keep it up", or last month's comment pasted again. Everything downstream, including what the employee reads, inherits that. So I put the AI at the moment the review is written, not after.

The main feature is a **Review Coach** that reads the comment against the scores before the manager saves. It points out where they disagree, where a low score has no reason, where the wording is vague or about the person rather than the work, and whether last month's requests ("agree the loading sequence with dispatch") were followed up. When a score and comment don't match, it suggests the score the comment actually points to and a sentence to explain the gap. The facts in that sentence are left as `[blanks]` for the manager to fill in, because the AI has no way of knowing what really happened on the floor.

A few rules I set for myself:

- **Use AI only where code can't do the job.** Score changes, copied comments, trends and who needs attention are all plain code. Reading a sentence against a number is where a language model actually helps.
- **Make every claim checkable.** The AI has to quote the manager's exact words, and the server throws away anything whose quote isn't really in the comment. Testing showed why this matters: at one point the model called "lazy and has a bad attitude" next to a Teamwork 2 a contradiction and suggested a 5. There's now a rule in code for that case too.
- **The manager stays in charge.** Nothing is rewritten and nothing is blocked. "Submit anyway" always works. The app records whether the manager fixed the comment or overrode the coach, and the dashboard shows those numbers, so you can see whether the coach is earning its place instead of taking my word for it.
- **Stay up on free tiers.** Gemini first, Groq if that fails, plain-code checks if both are down. I tried the bigger Gemini models first, but they timed out on the free tier, so I went with Flash-Lite.

Two other things you can't see from inside a single review. On the dashboard, a consistency check compares a month's comments across the team and flags the same score given for opposite behaviour, or a halo score. The AI only sees E1, E2 and so on, never names. On the employee side, **Growth Steps** turn the comment into two or three concrete things to do next month, each tied to the words it came from. If the feedback is too vague to act on, it suggests questions to ask the manager instead of making advice up.

## With more time

- Real logins (Supabase Auth with per-user row-level security) instead of demo accounts.
- Let the manager approve Growth Steps before the employee sees them.
- Compare scoring across managers, not just within one team.
- A proper evaluation set of realistic comments to measure how often the coach is right, rather than a handful of fixed test cases.
- An edit history for reviews, and a paid AI tier that doesn't train on our data before any real HR data goes in.
