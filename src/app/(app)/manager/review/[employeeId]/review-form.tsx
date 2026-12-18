"use client";

import { startTransition, useActionState, useRef, useState, useTransition } from "react";
import { Spinner } from "@/components/skeleton";
import { PLACEHOLDER, type CoachResult } from "@/lib/coach";
import { DIMENSIONS, type AiCheckStatus, type DimensionKey, type Scores } from "@/lib/domain";
import {
  COMMENT_MAX_LENGTH,
  COMMENT_MIN_LENGTH,
  reviewFieldErrors,
  reviewInputSchema,
  type ReviewField,
} from "@/lib/review-input";
import { checkReviewAction, saveReviewAction, type SaveState } from "./actions";
import { CoachChecking, CoachPanel } from "./coach-panel";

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

function statusFor(result: CoachResult, firstFlags: number): AiCheckStatus {
  if (result.source === "rules") return "unavailable";
  if (firstFlags === 0) return "passed";
  return result.issues.length === 0 ? "edited_after_flags" : "overridden";
}

export function ReviewForm({ employeeId, month, initialScores, initialComment = "" }: Props) {
  const [state, save, saving] = useActionState<SaveState, FormData>(saveReviewAction, {});
  const [checking, startChecking] = useTransition();
  const [scores, setScores] = useState<Partial<Scores>>(initialScores ?? {});
  const [comment, setComment] = useState(initialComment);
  const [check, setCheck] = useState<{ draft: string; result: CoachResult } | null>(null);
  const [firstFlags, setFirstFlags] = useState<number | null>(null);
  const [checkError, setCheckError] = useState<SaveState>({});
  const [triedIncomplete, setTriedIncomplete] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const draft = JSON.stringify([scores, comment.trim()]);
  const checkedThisDraft = check?.draft === draft;
  const busy = saving || checking;

  // Same rules as the server, checked in the browser so an incomplete form never hits the server.
  // Errors only show after a submit attempt and clear as each field is filled in.
  const parsed = reviewInputSchema.safeParse({ employeeId, month, scores, comment });
  const draftErrors = parsed.success ? {} : reviewFieldErrors(parsed.error.issues);
  const showDraftErrors = triedIncomplete && !parsed.success;

  const fieldErrors = {
    ...state.fieldErrors,
    ...checkError.fieldErrors,
    ...(showDraftErrors ? draftErrors : {}),
  };
  const onlyComment = Object.keys(draftErrors).length === 1 && draftErrors.comment;
  const error = showDraftErrors
    ? onlyComment
      ? `Comment: ${draftErrors.comment}.`
      : `Fill in all three scores and a comment of at least ${COMMENT_MIN_LENGTH} characters.`
    : (checkError.error ?? state.error);

  // Returns true when the form is complete; otherwise shows the errors and focuses the first gap.
  function ensureComplete() {
    if (parsed.success) return true;
    setTriedIncomplete(true);
    const first = (["outputQuality", "attendance", "teamwork", "comment"] as ReviewField[]).find(
      (key) => key in draftErrors,
    );
    if (first === "comment") textRef.current?.focus();
    else if (first)
      formRef.current?.querySelector<HTMLInputElement>(`input[name="${first}"]`)?.focus();
    return false;
  }

  function submit(formData: FormData, result: CoachResult, first: number) {
    formData.set(
      "coach",
      JSON.stringify({ status: statusFor(result, first), flagsInitial: first, check: result }),
    );
    startTransition(() => save(formData));
  }

  function runCheck(thenSubmit: boolean) {
    if (!formRef.current || !ensureComplete()) return;
    const formData = new FormData(formRef.current);
    const draftAtCheck = draft;

    startChecking(async () => {
      const res = await checkReviewAction(formData);
      if (!res.ok) {
        setCheckError({ error: res.error, fieldErrors: res.fieldErrors });
        return;
      }
      setCheckError({});
      const flags = res.result.issues.length;
      const first = firstFlags ?? flags;
      setFirstFlags(first);
      setCheck({ draft: draftAtCheck, result: res.result });
      if (thenSubmit && flags === 0) submit(formData, res.result, first);
    });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!ensureComplete()) return;
    if (checkedThisDraft && check && firstFlags !== null) {
      submit(new FormData(e.currentTarget), check.result, firstFlags);
    } else {
      runCheck(true);
    }
  }

  // Appends a suggested sentence and selects its first [gap], so the manager can type over it.
  function addSentence(sentence: string) {
    const base = comment.trimEnd();
    const next = base ? `${base} ${sentence}` : sentence;
    setComment(next);
    requestAnimationFrame(() => {
      const box = textRef.current;
      const gap = PLACEHOLDER.exec(next.slice(base.length));
      if (!box || !gap) return;
      const start = base.length + gap.index;
      box.focus();
      box.setSelectionRange(start, start + gap[0].length);
    });
  }

  function showQuote(quote: string) {
    const box = textRef.current;
    if (!box || !quote) return;
    const start = comment.toLowerCase().indexOf(quote.toLowerCase());
    if (start < 0) return;
    box.focus();
    box.setSelectionRange(start, start + quote.length);
  }

  const hasOpenIssues = checkedThisDraft && (check?.result.issues.length ?? 0) > 0;

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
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
                  className={`cursor-pointer rounded-lg border px-2 py-2 text-center transition has-focus-visible:ring-2 has-focus-visible:ring-sky-300 ${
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
          {fieldErrors[d.key] && <p className="mt-1 text-sm text-rose-600">{fieldErrors[d.key]}</p>}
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
          ref={textRef}
          aria-invalid={Boolean(fieldErrors.comment)}
          id="comment"
          name="comment"
          rows={6}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={COMMENT_MAX_LENGTH}
          className="mt-2 block w-full rounded-lg border border-slate-300 px-3 py-2 shadow-sm selection:bg-amber-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 focus:outline-none aria-invalid:border-rose-400"
          placeholder="e.g. Temperature logs were complete every shift. Two late starts in the second week…"
        />
        <div className="mt-1 flex justify-between text-xs">
          <span className="text-rose-600">{fieldErrors.comment}</span>
          <span
            className={
              comment.trim().length < COMMENT_MIN_LENGTH ? "text-slate-400" : "text-slate-500"
            }
          >
            {comment.trim().length} / {COMMENT_MAX_LENGTH}
          </span>
        </div>
      </div>

      {checking ? (
        <CoachChecking />
      ) : (
        check && (
          <CoachPanel
            result={check.result}
            stale={!checkedThisDraft}
            scores={scores}
            comment={comment}
            onQuoteClick={showQuote}
            onSetScore={(key, value) => setScores((s) => ({ ...s, [key]: value }))}
            onAddSentence={addSentence}
          />
        )
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 font-medium text-white shadow-sm transition disabled:opacity-60 ${
            hasOpenIssues ? "bg-amber-600 hover:bg-amber-700" : "bg-sky-700 hover:bg-sky-800"
          }`}
        >
          {busy && <Spinner />}
          {checking
            ? "Checking…"
            : saving
              ? "Saving…"
              : hasOpenIssues
                ? "Submit anyway"
                : initialScores
                  ? "Update review"
                  : "Submit review"}
        </button>
        {!checkedThisDraft && (
          <button
            type="button"
            disabled={busy}
            onClick={() => runCheck(false)}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm transition hover:bg-slate-50 disabled:opacity-60"
          >
            Check review
          </button>
        )}
        <p className="text-xs text-slate-500">
          Submitting runs a quick check first. You always have the final say.
        </p>
      </div>
    </form>
  );
}
