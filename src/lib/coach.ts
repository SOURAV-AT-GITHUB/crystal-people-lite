import { DIMENSIONS, type DimensionKey, type Scores } from "./domain";
import { formatMonth, type MonthKey } from "./month";
import { findAsks } from "./stats";

export type Stance = "supports" | "contradicts" | "not_mentioned";

export type IssueType =
  | "mismatch"
  | "unexplained_score"
  | "follow_up"
  | "vague"
  | "personality"
  | "copy_paste"
  | "too_short";

export type Issue = {
  type: IssueType;
  dimension: DimensionKey | null;
  quote: string;
  message: string;
  /** For a mismatch: the score the comment actually points to. */
  suggestedScore?: number;
  /** A sentence the manager could add, with [placeholders] for the facts only they know. */
  addition?: string;
};

/** One request from the last review and whether the new comment says what came of it. */
export type FollowUp = { ask: string; month: MonthKey; addressed: boolean; quote: string };

export type CoachResult = {
  source: "ai" | "rules";
  dimensions: { dimension: DimensionKey; stance: Stance; quote: string }[];
  followUps: FollowUp[];
  issues: Issue[];
};

export type PastReview = { month: MonthKey; scores: Scores; comment: string };

// What the AI is asked to return. Everything in it is checked against the comment before use.
export type AiAnswer = {
  dimensions: {
    dimension: DimensionKey;
    stance: Stance;
    quote: string;
    /** 1–5 for a contradiction, 0 otherwise. */
    fitsScore?: number;
    addSentence?: string;
  }[];
  issues: { type: "vague" | "personality"; quote: string; suggestion: string }[];
  /** "ask" is the 1-based number of a request from lastAsks(). */
  followUps?: { ask: number; addressed: boolean; quote: string }[];
};

// Requests the manager made in the last review, e.g. "Agree the loading sequence with dispatch".
export function lastAsks(history: PastReview[]) {
  const last = history[0];
  return last ? { month: last.month, asks: findAsks(last.comment) } : null;
}

// Keep a follow-up only if it names a real request, and an "addressed" claim only if its quote is
// in the new comment. An "addressed" claim with a made-up quote is dropped rather than flagged.
function verifyFollowUps(answer: AiAnswer, comment: string, history: PastReview[]): FollowUp[] {
  const last = lastAsks(history);
  if (!last) return [];
  const result: FollowUp[] = [];
  for (const f of answer.followUps ?? []) {
    const ask = last.asks[f.ask - 1];
    if (!ask || result.some((r) => r.ask === ask)) continue;
    if (!f.addressed) result.push({ ask, month: last.month, addressed: false, quote: "" });
    else if (quoteIsIn(comment, f.quote)) {
      result.push({ ask, month: last.month, addressed: true, quote: f.quote });
    }
  }
  return result;
}

const MIN_WORDS = 15;
const COPY_THRESHOLD = 0.7;
const MAX_AI_ISSUES = 3;

const label = (key: DimensionKey) => DIMENSIONS.find((d) => d.key === key)!.label;

// A [bracketed] gap the manager has to fill in, e.g. "[what happened at the audit]".
export const PLACEHOLDER = /\[[^\[\]]{2,80}\]/;

// The AI may only suggest a sentence frame: the facts stay as [placeholders] for the manager,
// so it can never put invented events into a review. Anything else is dropped.
export function cleanAddition(sentence: string) {
  const text = sentence.trim().replace(/\s+/g, " ");
  if (!text || text.length > 220 || !PLACEHOLDER.test(text)) return "";
  return text;
}

export function normalize(text: string) {
  return text.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
}

export function quoteIsIn(comment: string, quote: string) {
  const q = normalize(quote);
  return q.length >= 3 && normalize(comment).includes(q);
}

export function wordCount(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function scoreChange(scores: Scores, previous: Scores | undefined, key: DimensionKey) {
  return previous ? scores[key] - previous[key] : null;
}

// Very low, very high, or a big jump: the employee deserves a reason.
export function needsExplanation(scores: Scores, previous?: Scores): DimensionKey[] {
  return DIMENSIONS.map((d) => d.key).filter((key) => {
    const change = scoreChange(scores, previous, key);
    return scores[key] <= 2 || scores[key] === 5 || (change !== null && Math.abs(change) >= 2);
  });
}

// Dice coefficient on word pairs. Good enough to spot a pasted comment with a name swapped.
export function similarity(a: string, b: string) {
  const pairs = (text: string) => {
    const words = normalize(text)
      .replace(/[^\w\s']/g, "")
      .split(" ")
      .filter(Boolean);
    const set = new Map<string, number>();
    for (let i = 0; i < words.length - 1; i++) {
      const key = `${words[i]} ${words[i + 1]}`;
      set.set(key, (set.get(key) ?? 0) + 1);
    }
    return set;
  };
  const pa = pairs(a);
  const pb = pairs(b);
  let total = 0;
  let shared = 0;
  for (const count of pa.values()) total += count;
  for (const count of pb.values()) total += count;
  for (const [key, count] of pa) shared += Math.min(count, pb.get(key) ?? 0);
  return total === 0 ? 0 : (2 * shared) / total;
}

const KEYWORDS: Record<DimensionKey, string[]> = {
  outputQuality: [
    "quality",
    "accura",
    "error",
    "mistake",
    "log",
    "record",
    "picking",
    "label",
    "output",
    "check",
    "paperwork",
    "careful",
    "audit",
    "damage",
    "work",
    "deliver",
    "fault",
    "repair",
  ],
  attendance: [
    "attendance",
    "late",
    "on time",
    "punctual",
    "absen",
    "leave",
    "present",
    "missed",
    "shift",
    "sick",
    "holiday",
    "day off",
  ],
  teamwork: [
    "team",
    "help",
    "colleague",
    "handover",
    "communicat",
    "train",
    "collaborat",
    "support",
    "conflict",
    "together",
    "share",
    "cooperat",
    "friction",
  ],
};

export function mentions(comment: string, key: DimensionKey) {
  const text = normalize(comment);
  return KEYWORDS[key].some((word) => text.includes(word));
}

function unexplainedIssue(key: DimensionKey, scores: Scores, previous?: Scores): Issue {
  const change = scoreChange(scores, previous, key);
  const changeText =
    change !== null && change !== 0 ? ` (${change > 0 ? "+" : ""}${change} from last month)` : "";
  return {
    type: "unexplained_score",
    dimension: key,
    quote: "",
    message: `${label(key)} is ${scores[key]}${changeText} but the comment doesn't say why.`,
  };
}

// Checks that never need AI.
function basicIssues(comment: string, history: PastReview[]): Issue[] {
  const issues: Issue[] = [];

  const words = wordCount(comment);
  if (words < MIN_WORDS) {
    issues.push({
      type: "too_short",
      dimension: null,
      quote: "",
      message: `Only ${words} words. Add a concrete example behind each score.`,
    });
  }

  const copied = history
    .map((r) => ({ month: r.month, score: similarity(comment, r.comment) }))
    .sort((a, b) => b.score - a.score)[0];
  if (copied && copied.score >= COPY_THRESHOLD) {
    issues.push({
      type: "copy_paste",
      dimension: null,
      quote: "",
      message: `This is ${Math.round(copied.score * 100)}% the same as the ${formatMonth(copied.month)} comment. Is it really the same month?`,
    });
  }

  return issues;
}

export function checkWithRules(
  scores: Scores,
  comment: string,
  history: PastReview[],
): CoachResult {
  const previous = history[0]?.scores;
  const unexplained = needsExplanation(scores, previous)
    .filter((key) => !mentions(comment, key))
    .map((key) => unexplainedIssue(key, scores, previous));

  return {
    source: "rules",
    dimensions: [],
    followUps: [],
    issues: [...unexplained, ...basicIssues(comment, history)],
  };
}

// Two quotes point at the same words when one contains the other.
function overlaps(a: string, b: string) {
  const x = normalize(a);
  const y = normalize(b);
  return x.length > 0 && y.length > 0 && (x.includes(y) || y.includes(x));
}

export function checkWithAi(
  answer: AiAnswer,
  scores: Scores,
  comment: string,
  history: PastReview[],
): CoachResult {
  const previous = history[0]?.scores;
  const flagged = answer.issues.filter((i) => quoteIsIn(comment, i.quote));
  const vagueQuotes = flagged.filter((i) => i.type === "vague").map((i) => i.quote);
  const labelQuotes = flagged.filter((i) => i.type === "personality").map((i) => i.quote);

  const dimensions = DIMENSIONS.map(({ key }) => {
    const none = { dimension: key, stance: "not_mentioned" as Stance, quote: "" };
    const found = answer.dimensions.find((d) => d.dimension === key);
    if (!found) return none;
    const quoteOk = quoteIsIn(comment, found.quote);
    // A contradiction or support claim has to point at real words in the comment.
    if (found.stance !== "not_mentioned" && !quoteOk) return none;
    // A character label ("lazy") next to a low or middle score is criticism that fits the score,
    // only badly worded: it is reported once, as a personality issue, not as a mismatch.
    if (
      found.stance === "contradicts" &&
      scores[key] <= 3 &&
      labelQuotes.some((q) => overlaps(q, found.quote))
    ) {
      return { dimension: key, stance: "supports" as Stance, quote: found.quote };
    }
    // A phrase the AI itself calls vague ("good month") is not evidence for a score.
    if (found.stance === "supports" && vagueQuotes.some((q) => overlaps(q, found.quote))) {
      return none;
    }
    return { dimension: key, stance: found.stance, quote: quoteOk ? found.quote : "" };
  });

  const aiFor = (key: DimensionKey) => answer.dimensions.find((d) => d.dimension === key);

  const mismatches: Issue[] = dimensions
    .filter((d) => d.stance === "contradicts")
    .map((d) => {
      const current = scores[d.dimension];
      const fits = aiFor(d.dimension)?.fitsScore ?? 0;
      const suggestedScore = Number.isInteger(fits) && fits >= 1 && fits <= 5 && fits !== current;
      const addition = cleanAddition(aiFor(d.dimension)?.addSentence ?? "");
      return {
        type: "mismatch",
        dimension: d.dimension,
        quote: d.quote,
        message:
          `"${d.quote}" doesn't fit a ${label(d.dimension)} score of ${current}.` +
          (suggestedScore ? ` The comment reads more like a ${fits}.` : "") +
          " Change the score or explain the gap.",
        ...(suggestedScore && { suggestedScore: fits }),
        ...(addition && { addition }),
      };
    });

  const unexplained = needsExplanation(scores, previous)
    .filter((key) => dimensions.find((d) => d.dimension === key)?.stance === "not_mentioned")
    .map((key) => {
      const addition = cleanAddition(aiFor(key)?.addSentence ?? "");
      return { ...unexplainedIssue(key, scores, previous), ...(addition && { addition }) };
    });

  const followUps = verifyFollowUps(answer, comment, history);
  const followUpIssues: Issue[] = followUps
    .filter((f) => !f.addressed)
    .map((f) => ({
      type: "follow_up",
      dimension: null,
      quote: "",
      message: `In ${formatMonth(f.month)} you asked: "${f.ask}" This review doesn't say whether it happened.`,
    }));

  // A phrase already shown as a mismatch is not repeated as a wording issue.
  const wording: Issue[] = flagged
    .filter((i) => !mismatches.some((m) => overlaps(m.quote, i.quote)))
    .slice(0, MAX_AI_ISSUES)
    .map((i) => ({
      type: i.type,
      dimension: null,
      quote: i.quote,
      message:
        i.type === "vague"
          ? `"${i.quote}" is vague. ${i.suggestion}`.trim()
          : `"${i.quote}" describes the person, not what they did. ${i.suggestion}`.trim(),
    }));

  return {
    source: "ai",
    dimensions,
    followUps,
    issues: [
      ...mismatches,
      ...unexplained,
      ...followUpIssues,
      ...wording,
      ...basicIssues(comment, history),
    ],
  };
}
