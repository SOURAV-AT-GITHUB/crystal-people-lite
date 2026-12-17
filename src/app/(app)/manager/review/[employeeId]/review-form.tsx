"use client";

import { useActionState, useState } from "react";
import { DIMENSIONS, type DimensionKey, type Scores } from "@/lib/domain";
import { COMMENT_MAX_LENGTH, COMMENT_MIN_LENGTH } from "@/lib/review-input";
import { saveReviewAction, type SaveState } from "./actions";

const SCORE_LABELS = ["Poor", "Below expectations", "Meets expectations", "Strong", "Excellent"];

const HINTS: Record<DimensionKey, string> = {
  outputQuality: "Accuracy, completeness and care in the work itself.",
  attendance: "Punctuality, planned vs unplanned absence, handovers attended.",
  teamwork: "Communication, helping others, handling disagreements.",
};

type Props = {
  employeeId: string;
  month: string;
  initialScores?: Scores;
  initialComment?: string;
};

export function ReviewForm({ employeeId, month, initialScores, initialComment = "" }: Props) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveReviewAction, {});
  const [scores, setScores] = useState<Partial<Scores>>(initialScores ?? {});
  const [comment, setComment] = useState(initialComment);

  const length = comment.trim().length;
  const isEdit = Boolean(initialScores);

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="employeeId" value={employeeId} />
      <input type="hidden" name="month" value={month} />

      {DIMENSIONS.map((d) => (
        <fieldset key={d.key}>
          <legend className="font-medium">{d.label}</legend>
          <p className="text-sm text-slate-500">{HINTS[d.key]}</p>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((value) => {
              const selected = scores[d.key] === value;
              return (
                <label
                  key={value}
                  className={`cursor-pointer rounded-lg border px-2 py-2 text-center transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sky-300 ${
                    selected
                      ? "border-sky-600 bg-sky-50 text-sky-900"
                      : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name={d.key}
                    value={value}
                    checked={selected}
                    onChange={() => setScores((s) => ({ ...s, [d.key]: value }))}
                    className="sr-only"
                  />
                  <span className="block text-lg font-semibold">{value}</span>
                  <span className="block text-[11px] leading-tight text-slate-500">
                    {SCORE_LABELS[value - 1]}
                  </span>
                </label>
              );
            })}
          </div>
          {state.fieldErrors?.[d.key] && (
            <p className="mt-1 text-sm text-rose-600">{state.fieldErrors[d.key]}</p>
          )}
        </fieldset>
      ))}

      <div>
        <label htmlFor="comment" className="font-medium">
          Comment
        </label>
        <p className="text-sm text-slate-500">
          What went well, what didn&apos;t, and what you&apos;d like to see next month. Be specific.
        </p>
        <textarea
          id="comment"
          name="comment"
          rows={6}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={COMMENT_MAX_LENGTH}
          className="mt-2 block w-full rounded-lg border border-slate-300 px-3 py-2 shadow-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-200 focus:outline-none"
          placeholder="e.g. Temperature logs were complete every shift. Two late starts in the second week…"
        />
        <div className="mt-1 flex justify-between text-xs">
          <span className="text-rose-600">{state.fieldErrors?.comment}</span>
          <span className={length < COMMENT_MIN_LENGTH ? "text-slate-400" : "text-slate-500"}>
            {length} / {COMMENT_MAX_LENGTH}
          </span>
        </div>
      </div>

      {state.error && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-sky-700 px-5 py-2.5 font-medium text-white shadow-sm transition hover:bg-sky-800 disabled:opacity-60"
      >
        {pending ? "Saving…" : isEdit ? "Update review" : "Submit review"}
      </button>
    </form>
  );
}
