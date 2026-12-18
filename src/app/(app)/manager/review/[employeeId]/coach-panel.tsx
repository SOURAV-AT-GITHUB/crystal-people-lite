import { Skeleton, Spinner } from "@/components/skeleton";
import type { CoachResult, IssueType, Stance } from "@/lib/coach";
import { DIMENSIONS, type DimensionKey, type Scores } from "@/lib/domain";

const dimensionLabel = (key: DimensionKey) => DIMENSIONS.find((d) => d.key === key)?.label ?? key;

const STANCE: Record<Stance, { text: string; className: string; icon: string }> = {
  supports: {
    text: "Explained",
    className: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    icon: "✓",
  },
  contradicts: {
    text: "Doesn't match",
    className: "bg-rose-50 text-rose-800 ring-rose-200",
    icon: "✕",
  },
  not_mentioned: {
    text: "Not mentioned",
    className: "bg-slate-50 text-slate-600 ring-slate-200",
    icon: "–",
  },
};

const ISSUE_LABEL: Record<IssueType, string> = {
  mismatch: "Score and comment disagree",
  unexplained_score: "No reason given",
  follow_up: "Last month's request not followed up",
  vague: "Vague",
  personality: "About the person, not the work",
  copy_paste: "Looks copied",
  too_short: "Too short",
};

type Props = {
  result: CoachResult;
  stale: boolean;
  scores: Partial<Scores>;
  comment: string;
  onQuoteClick: (quote: string) => void;
  onSetScore: (dimension: DimensionKey, value: number) => void;
  onAddSentence: (sentence: string) => void;
};

export function CoachPanel({
  result,
  stale,
  scores,
  comment,
  onQuoteClick,
  onSetScore,
  onAddSentence,
}: Props) {
  const clean = result.issues.length === 0;

  return (
    <section
      aria-live="polite"
      className={`rounded-xl border p-4 transition ${stale ? "opacity-60" : ""} ${
        clean ? "border-emerald-200 bg-emerald-50/50" : "border-amber-200 bg-amber-50/50"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-medium">Review check</h3>
        <span className="text-xs text-slate-500">
          {result.source === "ai" ? "AI check" : "AI unavailable — basic checks only"}
        </span>
      </div>

      {result.dimensions.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {result.dimensions.map((d) => {
            const stance = STANCE[d.stance];
            const label = DIMENSIONS.find((x) => x.key === d.dimension)?.label;
            return (
              <li
                key={d.dimension}
                title={d.quote ? `"${d.quote}"` : undefined}
                className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${stance.className}`}
              >
                {stance.icon} {label}: {stance.text}
              </li>
            );
          })}
        </ul>
      )}

      {result.followUps.some((f) => f.addressed) && (
        <ul className="mt-3 space-y-1 text-sm">
          {result.followUps
            .filter((f) => f.addressed)
            .map((f) => (
              <li key={f.ask} className="flex gap-2 text-slate-700">
                <span className="text-emerald-600">✓</span>
                <span>
                  Follows up on <span className="italic">“{f.ask}”</span>
                  <button
                    type="button"
                    onClick={() => onQuoteClick(f.quote)}
                    className="ml-2 text-xs text-sky-700 hover:underline"
                  >
                    Show in comment
                  </button>
                </span>
              </li>
            ))}
        </ul>
      )}

      {clean ? (
        <p className="mt-3 text-sm text-emerald-800">
          Looks good: the comment backs up the scores.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {result.issues.map((issue, i) => (
            <li key={i} className="rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-slate-200">
              <p className="text-xs font-semibold tracking-wide text-amber-800 uppercase">
                {ISSUE_LABEL[issue.type]}
              </p>
              <p className="mt-0.5 text-slate-700">{issue.message}</p>
              {issue.addition && (
                <p className="mt-2 rounded-md bg-sky-50 px-2.5 py-1.5 text-slate-700 italic ring-1 ring-sky-100">
                  {issue.addition}
                </p>
              )}
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {issue.quote && (
                  <button
                    type="button"
                    onClick={() => onQuoteClick(issue.quote)}
                    className="text-sky-700 hover:underline"
                  >
                    Show in comment
                  </button>
                )}
                {issue.dimension && issue.suggestedScore && (
                  <button
                    type="button"
                    disabled={scores[issue.dimension] === issue.suggestedScore}
                    onClick={() => onSetScore(issue.dimension!, issue.suggestedScore!)}
                    className="font-medium text-sky-700 hover:underline disabled:text-slate-400 disabled:no-underline"
                  >
                    {scores[issue.dimension] === issue.suggestedScore
                      ? `Score set to ${issue.suggestedScore}`
                      : `Change ${dimensionLabel(issue.dimension)} to ${issue.suggestedScore}`}
                  </button>
                )}
                {issue.addition && (
                  <button
                    type="button"
                    disabled={comment.includes(issue.addition)}
                    onClick={() => onAddSentence(issue.addition!)}
                    className="font-medium text-sky-700 hover:underline disabled:text-slate-400 disabled:no-underline"
                  >
                    {comment.includes(issue.addition)
                      ? "Added: fill in the [brackets]"
                      : "Add this sentence to the comment"}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {stale && (
        <p className="mt-3 text-xs text-slate-500">
          You&apos;ve changed the review since this check. Submitting will check it again.
        </p>
      )}
    </section>
  );
}

// Placeholder while the check runs (the AI takes a few seconds).
export function CoachChecking() {
  return (
    <section aria-busy="true" className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
      <p className="flex items-center gap-2 text-sm font-medium text-slate-700">
        <Spinner className="text-sky-600" />
        Checking the comment against the scores…
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-6 w-40 rounded-full" />
        ))}
      </div>
      <Skeleton className="mt-3 h-14 rounded-lg" />
    </section>
  );
}
