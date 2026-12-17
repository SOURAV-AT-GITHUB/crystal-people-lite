"use server";

import { redirect } from "next/navigation";
import { reviewInputSchema } from "@/lib/review-input";
import { requireViewer } from "@/lib/server/auth";
import { getEmployee } from "@/lib/server/dal/employees";
import { DataAccessError } from "@/lib/server/dal/errors";
import { saveReview } from "@/lib/server/dal/reviews";

export type SaveState = {
  error?: string;
  fieldErrors?: Partial<Record<"outputQuality" | "attendance" | "teamwork" | "comment", string>>;
};

export async function saveReviewAction(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const viewer = await requireViewer("manager");

  const input = {
    employeeId: String(formData.get("employeeId") ?? ""),
    month: String(formData.get("month") ?? ""),
    scores: {
      outputQuality: Number(formData.get("outputQuality")) || undefined,
      attendance: Number(formData.get("attendance")) || undefined,
      teamwork: Number(formData.get("teamwork")) || undefined,
    },
    comment: String(formData.get("comment") ?? ""),
  };

  const parsed = reviewInputSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: SaveState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.at(-1) as keyof NonNullable<SaveState["fieldErrors"]>;
      fieldErrors[key] ??= issue.message;
    }
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }

  let name: string;
  try {
    const review = await saveReview(viewer, parsed.data);
    name = (await getEmployee(viewer, review.employeeId)).name;
  } catch (err) {
    if (err instanceof DataAccessError) return { error: err.message };
    throw err;
  }

  redirect(`/manager?month=${parsed.data.month}&saved=${encodeURIComponent(name)}`);
}
