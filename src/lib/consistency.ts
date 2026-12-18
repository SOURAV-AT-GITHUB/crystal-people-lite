/**
 * Team consistency check: does the manager score the same evidence the same way across the team?
 * The AI proposes cases; everything here re-checks them against the real scores and comments,
 * so a case is shown only if the scores really are what it says and every quote is real.
 */
import { quoteIsIn } from "./coach";
import { DIMENSIONS, type DimensionKey, type Scores } from "./domain";

export type FindingKind =
  "same_score_different_evidence" | "different_score_same_evidence" | "halo";

export const FINDING_KINDS: FindingKind[] = [
  "same_score_different_evidence",
  "different_score_same_evidence",
  "halo",
];

/** One reviewed person as sent to the AI. "ref" (E1, E2…) stands in for the name. */
export type TeamReview = {
  ref: string;
  employeeId: string;
  name: string;
  scores: Scores;
  comment: string;
};

export type AiFinding = {
  kind: FindingKind;
  dimension: DimensionKey;
  people: { ref: string; quote: string }[];
  note: string;
};

export type Finding = {
  kind: FindingKind;
  dimension: DimensionKey;
  people: { employeeId: string; name: string; score: number; quote: string }[];
  note: string;
};

const MAX_FINDINGS = 5;
const isDimension = (key: string): key is DimensionKey => DIMENSIONS.some((d) => d.key === key);

function scoresFit(kind: FindingKind, dimension: DimensionKey, people: TeamReview[]) {
  const scores = people.map((p) => p.scores[dimension]);
  switch (kind) {
    case "same_score_different_evidence":
      return people.length >= 2 && scores.every((s) => s === scores[0]);
    case "different_score_same_evidence":
      return people.length >= 2 && Math.max(...scores) !== Math.min(...scores);
    case "halo": {
      if (people.length !== 1) return false;
      const { outputQuality, attendance, teamwork } = people[0].scores;
      return outputQuality === attendance && attendance === teamwork;
    }
  }
}

export function verifyFindings(answer: AiFinding[], team: TeamReview[]): Finding[] {
  const byRef = new Map(team.map((t) => [t.ref.toUpperCase(), t]));
  const seen = new Set<string>();
  const findings: Finding[] = [];

  for (const f of answer) {
    if (!FINDING_KINDS.includes(f.kind) || !isDimension(f.dimension)) continue;
    const note = f.note.trim();
    if (!note || note.length > 300) continue;

    const people = f.people.map((p) => ({ ...p, review: byRef.get(p.ref.trim().toUpperCase()) }));
    const refs = people.map((p) => p.review?.ref);
    const allReal = people.every((p) => p.review && quoteIsIn(p.review.comment, p.quote));
    if (!allReal || new Set(refs).size !== refs.length) continue;

    const reviews = people.map((p) => p.review!);
    if (!scoresFit(f.kind, f.dimension, reviews)) continue;

    const key = `${f.kind}:${f.dimension}:${[...refs].sort().join(",")}`;
    if (seen.has(key)) continue;
    seen.add(key);

    findings.push({
      kind: f.kind,
      dimension: f.dimension,
      // The AI only knows refs: put the names back for the manager.
      note: note.replace(/\bE\d+\b/gi, (ref) => byRef.get(ref.toUpperCase())?.name ?? ref),
      people: people.map(({ review, quote }) => ({
        employeeId: review!.employeeId,
        name: review!.name,
        score: review!.scores[f.dimension],
        quote,
      })),
    });
    if (findings.length === MAX_FINDINGS) break;
  }
  return findings;
}
