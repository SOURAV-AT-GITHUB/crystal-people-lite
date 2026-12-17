"use server";

import { redirect } from "next/navigation";
import type { CoachResult } from "@/lib/coach";
import { reviewInputSchema } from "@/lib/review-input";
import { requireViewer } from "@/lib/server/auth";
import { checkReview } from "@/lib/server/coach";
import { getEmployee } from "@/lib/server/dal/employees";
import { DataAccessError } from "@/lib/server/dal/errors";
import { saveReview } from "@/lib/server/dal/reviews";

type FieldKey = "outputQuality" | "attendance" | "teamwork" | "comment";

export type SaveState = {
  error?: string;
  fieldErrors?: Partial<Record<FieldKey, string>>;
};

function readForm(formData: FormData) {
  return {
    employeeId: String(formData.get("employeeId") ?? ""),
    month: String(formData.get("month") ?? ""),
    scores: {
      outputQuality: Number(formData.get("outputQuality")) || undefined,
      attendance: Number(formData.get("attendance")) || undefined,
      teamwork: Number(formData.get("teamwork")) || undefined,
    },
    comment: String(formData.get("comment") ?? ""),
  };
}

function fieldErrorsFrom(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: SaveState["fieldErrors"] = {};
  for (const issue of issues) {
    const key = issue.path.at(-1) as FieldKey;
    errors[key] ??= issue.message;
  }
  return errors;
}

export type CheckState =
  | { ok: true; result: CoachResult }
  | { ok: false; error: string; fieldErrors?: SaveState["fieldErrors"] };

export async function checkReviewAction(formData: FormData): Promise<CheckState> {
  const viewer = await requireViewer("manager");
  const parsed = reviewInputSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return {
      ok: false,
      error: "Fill in all three scores and a comment first.",
      fieldErrors: fieldErrorsFrom(parsed.error.issues),
    };
  }
  try {
    return { ok: true, result: await checkReview(viewer, parsed.data) };
  } catch (err) {
    if (err instanceof DataAccessError) return { ok: false, error: err.message };
    throw err;
  }
}

export async function saveReviewAction(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const viewer = await requireViewer("manager");

  const parsed = reviewInputSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error.issues),
    };
  }

  let coach: unknown;
  try {
    const raw = formData.get("coach");
    coach = typeof raw === "string" && raw ? JSON.parse(raw) : undefined;
  } catch {
    coach = undefined;
  }

  let name: string;
  try {
    const review = await saveReview(viewer, parsed.data, coach);
    name = (await getEmployee(viewer, review.employeeId)).name;
  } catch (err) {
    if (err instanceof DataAccessError) return { error: err.message };
    throw err;
  }

  redirect(`/manager?month=${parsed.data.month}&saved=${encodeURIComponent(name)}`);
}
