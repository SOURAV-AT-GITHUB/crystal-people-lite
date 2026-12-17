import { DIMENSIONS, type Scores } from "@/lib/domain";

export function scoreTone(score: number) {
  if (score <= 2) return "bg-rose-50 text-rose-700 ring-rose-200";
  if (score < 3.5) return "bg-amber-50 text-amber-700 ring-amber-200";
  return "bg-emerald-50 text-emerald-700 ring-emerald-200";
}

export function ScoreBadge({ score, label }: { score: number; label?: string }) {
  return (
    <span
      title={label}
      className={`inline-flex h-7 min-w-7 items-center justify-center rounded-md px-1.5 text-sm font-semibold tabular-nums ring-1 ring-inset ${scoreTone(score)}`}
    >
      {Number.isInteger(score) ? score : score.toFixed(1)}
    </span>
  );
}

export function ScoreRow({ scores }: { scores: Scores }) {
  return (
    <div className="flex gap-1.5">
      {DIMENSIONS.map((d) => (
        <ScoreBadge key={d.key} score={scores[d.key]} label={d.label} />
      ))}
    </div>
  );
}

export function Change({ value }: { value: number | null }) {
  if (value === null) return <span className="text-slate-400">—</span>;
  if (Math.abs(value) < 0.05) return <span className="text-slate-500">±0</span>;
  const up = value > 0;
  return (
    <span className={up ? "text-emerald-700" : "text-rose-700"}>
      {up ? "▲" : "▼"} {Math.abs(value).toFixed(1)}
    </span>
  );
}
