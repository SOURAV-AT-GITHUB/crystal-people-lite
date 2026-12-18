import { Skeleton, Spinner } from "@/components/skeleton";
import type { CoachResult, IssueType, Stance } from "@/lib/coach";
import { DIMENSIONS } from "@/lib/domain";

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
  vague: "Vague",
  personality: "About the person, not the work",
  copy_paste: "Looks copied",
  too_short: "Too short",
};

type Props = {
  result: CoachResult;
  stale: boolean;
  onQuoteClick: (quote: string) => void;
};

export function CoachPanel({ result, stale, onQuoteClick }: Props) {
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
              {issue.quote && (
                <button
                  type="button"
                  onClick={() => onQuoteClick(issue.quote)}
                  className="mt-1 text-xs text-sky-700 hover:underline"
                >
                  Show in comment
                </button>
              )}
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
