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
