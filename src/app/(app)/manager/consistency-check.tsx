"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Skeleton, Spinner } from "@/components/skeleton";
import type { Finding, FindingKind } from "@/lib/consistency";
import { DIMENSIONS } from "@/lib/domain";
import type { MonthKey } from "@/lib/month";
import type { ConsistencyResult } from "@/lib/server/consistency";
import { consistencyAction } from "./actions";

const TITLE: Record<FindingKind, (area: string) => string> = {
  same_score_different_evidence: (area) => `Same ${area} score, different evidence`,
  different_score_same_evidence: (area) => `Different ${area} scores, similar evidence`,
  halo: (area) => `Same score in every area, but the comment is only about ${area}`,
};

const areaLabel = (key: string) => DIMENSIONS.find((d) => d.key === key)?.label ?? key;

export function ConsistencyCheck({ month, monthLabel }: { month: MonthKey; monthLabel: string }) {
  const [result, setResult] = useState<ConsistencyResult | null>(null);
  const [failed, setFailed] = useState(false);
  const [checking, startChecking] = useTransition();

  function run() {
    setFailed(false);
    startChecking(async () => {
      try {
        setResult(await consistencyAction(month));
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-medium">Scoring consistency</h2>
          <p className="text-sm text-slate-500">
            AI compares this month&apos;s comments across the team: same evidence, same score?
          </p>
        </div>
        <button
          type="button"
          onClick={run}
          disabled={checking}
          className="inline-flex items-center gap-2 rounded-lg border border-sky-200 px-3 py-1.5 text-sm font-medium text-sky-800 transition hover:bg-sky-50 disabled:cursor-wait disabled:opacity-70"
        >
          {checking && <Spinner />}
          {checking ? "Comparing…" : result ? "Check again" : `Check ${monthLabel}`}
        </button>
      </div>

      {checking ? (
        <div className="mt-4 space-y-3" aria-busy="true">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      ) : failed ? (
        <p className="mt-3 text-sm text-rose-700">Something went wrong. Try again.</p>
      ) : (
        result && <Result result={result} month={month} />
      )}
    </section>
  );
}

function Result({ result, month }: { result: ConsistencyResult; month: MonthKey }) {
  if (result.status === "unavailable") {
    return <p className="mt-3 text-sm text-slate-500">AI is busy right now. Try again later.</p>;
  }
  if (result.status === "too_few") {
    return (
      <p className="mt-3 text-sm text-slate-500">
        Only {result.compared} {result.compared === 1 ? "review" : "reviews"} this month: at least 3
        are needed to compare.
      </p>
    );
  }
  if (result.findings.length === 0) {
    return (
      <p className="mt-3 text-sm text-emerald-800">
        ✓ Compared {result.compared} reviews: no clear inconsistencies.
      </p>
    );
  }
  return (
    <ul className="mt-4 space-y-3">
      {result.findings.map((f, i) => (
        <FindingCard key={i} finding={f} month={month} />
      ))}
    </ul>
  );
}

function FindingCard({ finding, month }: { finding: Finding; month: MonthKey }) {
  const area = areaLabel(finding.dimension);
  return (
    <li className="rounded-lg bg-amber-50/60 p-3 ring-1 ring-amber-200">
      <p className="text-xs font-semibold tracking-wide text-amber-800 uppercase">
        {TITLE[finding.kind](area)}
      </p>
      <p className="mt-1 text-sm text-slate-700">{finding.note}</p>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {finding.people.map((p) => (
          <li key={p.employeeId}>
            <Link
              href={`/manager/review/${p.employeeId}?month=${month}`}
              className="block rounded-md bg-white px-3 py-2 text-sm ring-1 ring-slate-200 transition hover:ring-sky-300"
            >
              <span className="flex justify-between gap-2 font-medium">
                {p.name}
                <span className="text-slate-500 tabular-nums">
                  {area} {p.score}
                </span>
              </span>
              <span className="mt-0.5 block text-slate-600 italic">“{p.quote}”</span>
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
}
