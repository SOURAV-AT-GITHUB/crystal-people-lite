import { averageScore, DIMENSIONS, type Review } from "./domain";

const round = (n: number) => Math.round(n * 10) / 10;

// Expects reviews newest first, the way the data layer returns them.
export function summarize(reviews: Review[], window = 3) {
  if (reviews.length === 0) return null;

  const latest = reviews[0];
  const previous = reviews[1];
  const recent = reviews.slice(0, window);
  const oldest = recent[recent.length - 1];

  const areas = DIMENSIONS.map((d) => ({
    key: d.key,
    label: d.label,
    average: round(recent.reduce((sum, r) => sum + r.scores[d.key], 0) / recent.length),
    change: recent.length > 1 ? latest.scores[d.key] - oldest.scores[d.key] : 0,
  }));
  const sorted = [...areas].sort((a, b) => b.average - a.average);

  return {
    latestAverage: averageScore(latest.scores),
    change: previous ? round(averageScore(latest.scores) - averageScore(previous.scores)) : null,
    areas,
    strongest: sorted[0],
    weakest: sorted[sorted.length - 1],
    months: recent.length,
  };
}

export type Attention = { reasons: string[]; latest: Review };

// Plain rules for the manager's "needs attention" list. Expects reviews newest first.
export function needsAttention(reviews: Review[]): Attention | null {
  const [latest, previous] = reviews;
  if (!latest) return null;

  const reasons: string[] = [];
  for (const d of DIMENSIONS) {
    const score = latest.scores[d.key];
    const drop = previous ? previous.scores[d.key] - score : 0;
    if (score <= 2) reasons.push(`${d.label} at ${score}`);
    else if (drop >= 2) reasons.push(`${d.label} down ${drop}`);
  }
  if (previous) {
    const drop = averageScore(previous.scores) - averageScore(latest.scores);
    if (drop >= 0.7) reasons.push(`Average down ${round(drop)}`);
  }

  return reasons.length ? { reasons, latest } : null;
}

// Sentences where the manager asked for something specific, e.g. "For next month: ...".
export function findAsks(comment: string): string[] {
  return comment
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => /\b(next month|going forward|please|needs? to|i'd like|i want)\b/i.test(s))
    .map((s) => s.replace(/^for next month:\s*/i, ""))
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1));
}
