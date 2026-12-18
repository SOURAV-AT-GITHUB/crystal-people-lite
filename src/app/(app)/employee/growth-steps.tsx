"use client";

import { useEffect, useState, useTransition } from "react";
import { Skeleton, Spinner } from "@/components/skeleton";
import { DIMENSIONS } from "@/lib/domain";
import type { GrowthSteps as Steps } from "@/lib/growth";
import { growthStepsAction } from "./actions";

type Props = {
  reviewId: string;
  initial: Steps | null;
  auto: boolean;
};

export function GrowthSteps({ reviewId, initial, auto }: Props) {
  const [steps, setSteps] = useState(initial);
  const [failed, setFailed] = useState(false);
  const [loading, startLoading] = useTransition();

  function load() {
    startLoading(async () => {
      const result = await growthStepsAction(reviewId);
      setSteps(result);
      setFailed(result === null);
    });
  }

  useEffect(() => {
    if (auto && !initial) load();
    // Only on first render: auto-load the latest review once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div className="mt-4 rounded-lg border border-sky-100 bg-sky-50/60 p-4" aria-busy="true">
        <p className="flex items-center gap-2 text-sm text-sky-900">
          <Spinner className="text-sky-600" />
          Working out next steps from this feedback…
        </p>
        <div className="mt-3 space-y-2">
          <Skeleton className="h-4 w-11/12 bg-sky-100" />
          <Skeleton className="h-4 w-4/5 bg-sky-100" />
          <Skeleton className="h-4 w-3/5 bg-sky-100" />
        </div>
      </div>
    );
  }

  if (!steps) {
    return (
      <div className="mt-4 flex items-center gap-3 text-sm">
        <button
          type="button"
          onClick={load}
          className="rounded-lg border border-sky-200 px-3 py-1.5 text-sky-800 transition hover:bg-sky-50"
        >
          Suggest next steps
        </button>
        {failed && <span className="text-slate-500">AI is busy right now. Try again later.</span>}
      </div>
    );
  }

  const label = (key: string) => DIMENSIONS.find((d) => d.key === key)?.label ?? key;

  return (
    <div className="mt-4 rounded-lg border border-sky-100 bg-sky-50/60 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="text-sm font-semibold text-sky-900">What to work on next</h4>
        <span className="text-xs text-slate-500">
          AI-suggested from your manager&apos;s comment
        </span>
      </div>

      {steps.steps.length > 0 && (
        <ol className="mt-3 space-y-3">
          {steps.steps.map((step, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-700 text-xs font-semibold text-white">
                {i + 1}
              </span>
              <div>
                <p className="text-slate-800">{step.action}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {label(step.dimension)} · from &ldquo;{step.evidence}&rdquo;
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}

      {steps.questions.length > 0 && (
        <div className={steps.steps.length ? "mt-4" : "mt-3"}>
          <p className="text-sm text-slate-700">
            {steps.steps.length
              ? "Worth asking your manager:"
              : "This feedback is too general to act on. Questions to ask your manager:"}
          </p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {steps.questions.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ul>
        </div>
      )}

      {steps.steps.length === 0 && steps.questions.length === 0 && (
        <p className="mt-2 text-sm text-slate-600">Nothing specific to act on this month.</p>
      )}
    </div>
  );
}
