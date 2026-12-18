import type { AiCheckStatus, Review } from "@/lib/domain";

const ROWS: { status: AiCheckStatus; label: string; className: string }[] = [
  { status: "passed", label: "Clear on the first check", className: "bg-emerald-500" },
  { status: "edited_after_flags", label: "Improved after feedback", className: "bg-sky-600" },
  { status: "overridden", label: "Saved with flags open", className: "bg-amber-500" },
  { status: "unavailable", label: "AI unavailable, basic checks", className: "bg-slate-400" },
];

// What the Review Coach changed this month, from the outcome saved with each review.
// Plain counts, no AI call: it shows whether the coach is earning its place.
export function CoachImpact({ reviews }: { reviews: Review[] }) {
  const counts = new Map<AiCheckStatus, number>();
  for (const r of reviews) {
    if (r.aiCheckStatus) counts.set(r.aiCheckStatus, (counts.get(r.aiCheckStatus) ?? 0) + 1);
  }
  const checked = [...counts.values()].reduce((a, b) => a + b, 0);
  const notChecked = reviews.length - checked;
  const flagged = (counts.get("edited_after_flags") ?? 0) + (counts.get("overridden") ?? 0);
  const improved = counts.get("edited_after_flags") ?? 0;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-medium">Review Coach this month</h2>
        <p className="text-sm text-slate-500">
          {checked === 0
            ? "No review this month has gone through the coach yet."
            : flagged > 0
              ? `${improved} of ${flagged} flagged ${flagged === 1 ? "review was" : "reviews were"} improved before saving`
              : `${checked} checked, none needed changes`}
        </p>
      </div>

      {checked > 0 && (
        <>
          <div className="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-full bg-slate-100">
            {ROWS.map(({ status, className }) => {
              const n = counts.get(status) ?? 0;
              return n > 0 ? (
                <div key={status} className={className} style={{ flexGrow: n }} />
              ) : null;
            })}
          </div>
          <ul className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2 lg:grid-cols-4">
            {ROWS.map(({ status, label, className }) => (
              <li key={status} className="flex items-center gap-2">
                <span className={`size-2.5 rounded-full ${className}`} aria-hidden />
                <span className="text-slate-600">{label}</span>
                <span className="ml-auto font-medium tabular-nums lg:ml-0">
                  {counts.get(status) ?? 0}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {notChecked > 0 && (
        <p className="mt-2 text-xs text-slate-500">
          {notChecked} {notChecked === 1 ? "review was" : "reviews were"} entered before the coach
          existed (demo data).
        </p>
      )}
    </section>
  );
}
