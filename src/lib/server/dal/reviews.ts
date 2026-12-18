import "server-only";
import type { Review, Viewer } from "@/lib/domain";
import { currentMonthKey, monthKeyToDate, type MonthKey } from "@/lib/month";
import { coachRecordSchema, reviewInputSchema } from "@/lib/review-input";
import type { Json } from "../database.types";
import { getSupabase } from "../supabase";
import { assertCanViewEmployee, assertManagesEmployee } from "./employees";
import { DataAccessError, databaseError, forbidden } from "./errors";
import { REVIEW_COLUMNS, toReview } from "./mappers";

/** All reviews for one employee, newest month first. */
export async function listReviewsForEmployee(
  viewer: Viewer,
  employeeId: string,
): Promise<Review[]> {
  await assertCanViewEmployee(viewer, employeeId);
  const { data, error } = await getSupabase()
    .from("reviews")
    .select(REVIEW_COLUMNS)
    .eq("employee_id", employeeId)
    .order("review_month", { ascending: false });
  if (error) throw databaseError("listReviewsForEmployee", error);
  return data.map(toReview);
}

/** The review for one employee and month, or null if it hasn't been written yet. */
export async function getReview(
  viewer: Viewer,
  employeeId: string,
  month: MonthKey,
): Promise<Review | null> {
  await assertCanViewEmployee(viewer, employeeId);
  const { data, error } = await getSupabase()
    .from("reviews")
    .select(REVIEW_COLUMNS)
    .eq("employee_id", employeeId)
    .eq("review_month", monthKeyToDate(month))
    .maybeSingle();
  if (error) throw databaseError("getReview", error);
  return data ? toReview(data) : null;
}

/** The most recent reviews before a given month (context for the AI Review Coach). */
export async function listRecentReviews(
  viewer: Viewer,
  employeeId: string,
  beforeMonth: MonthKey,
  limit = 3,
): Promise<Review[]> {
  await assertCanViewEmployee(viewer, employeeId);
  const { data, error } = await getSupabase()
    .from("reviews")
    .select(REVIEW_COLUMNS)
    .eq("employee_id", employeeId)
    .lt("review_month", monthKeyToDate(beforeMonth))
    .order("review_month", { ascending: false })
    .limit(limit);
  if (error) throw databaseError("listRecentReviews", error);
  return data.map(toReview);
}

/** Every review the manager's team has for one month (for the dashboard's done / pending view). */
export async function listTeamReviewsForMonth(viewer: Viewer, month: MonthKey): Promise<Review[]> {
  if (viewer.role !== "manager") throw forbidden("Only managers have a team view.");
  const { data, error } = await getSupabase()
    .from("reviews")
    .select(`${REVIEW_COLUMNS}, employees!reviews_employee_id_fkey!inner(manager_id)`)
    .eq("employees.manager_id", viewer.employeeId)
    .eq("review_month", monthKeyToDate(month));
  if (error) throw databaseError("listTeamReviewsForMonth", error);
  return data.map(toReview);
}

/** The team's reviews between two months (inclusive), newest first. */
export async function listTeamReviewsBetween(
  viewer: Viewer,
  from: MonthKey,
  to: MonthKey,
): Promise<Review[]> {
  if (viewer.role !== "manager") throw forbidden("Only managers have a team view.");
  const { data, error } = await getSupabase()
    .from("reviews")
    .select(`${REVIEW_COLUMNS}, employees!reviews_employee_id_fkey!inner(manager_id)`)
    .eq("employees.manager_id", viewer.employeeId)
    .gte("review_month", monthKeyToDate(from))
    .lte("review_month", monthKeyToDate(to))
    .order("review_month", { ascending: false });
  if (error) throw databaseError("listTeamReviewsBetween", error);
  return data.map(toReview);
}

/**
 * Create or update a review. One review per employee per month: submitting again for the same
 * month updates the existing one. Only the employee's own manager can write it, and not for a
 * future month. Saving clears cached Growth Steps, since the comment may have changed.
 */
export async function saveReview(viewer: Viewer, input: unknown, coach?: unknown): Promise<Review> {
  const parsed = reviewInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new DataAccessError("invalid", parsed.error.issues[0]?.message ?? "Invalid review.");
  }
  const review = parsed.data;
  const coachRecord =
    coach === undefined ? null : (coachRecordSchema.safeParse(coach).data ?? null);

  await assertManagesEmployee(viewer, review.employeeId);
  if (review.month > currentMonthKey()) {
    throw new DataAccessError("invalid", "You can't review a month that hasn't started yet.");
  }

  const { data, error } = await getSupabase()
    .from("reviews")
    .upsert(
      {
        employee_id: review.employeeId,
        manager_id: viewer.employeeId,
        review_month: monthKeyToDate(review.month),
        output_quality: review.scores.outputQuality,
        attendance: review.scores.attendance,
        teamwork: review.scores.teamwork,
        comment: review.comment,
        ai_check: coachRecord?.check ?? null,
        ai_check_status: coachRecord?.status ?? null,
        ai_flags_initial: coachRecord?.flagsInitial ?? null,
        ai_growth_steps: null,
      },
      { onConflict: "employee_id,review_month" },
    )
    .select(REVIEW_COLUMNS)
    .single();
  if (error) throw databaseError("saveReview", error);
  return toReview(data);
}

/** Cached Growth Steps for all of an employee's reviews, keyed by review id. */
export async function listStoredGrowthSteps(
  viewer: Viewer,
  employeeId: string,
): Promise<Record<string, unknown>> {
  await assertCanViewEmployee(viewer, employeeId);
  const { data, error } = await getSupabase()
    .from("reviews")
    .select("id, ai_growth_steps")
    .eq("employee_id", employeeId)
    .not("ai_growth_steps", "is", null);
  if (error) throw databaseError("listStoredGrowthSteps", error);
  return Object.fromEntries(data.map((r) => [r.id, r.ai_growth_steps]));
}

/** The saved Review Coach result per review id, for showing follow-ups in the timeline. */
export async function listStoredChecks(
  viewer: Viewer,
  employeeId: string,
): Promise<Record<string, unknown>> {
  await assertCanViewEmployee(viewer, employeeId);
  const { data, error } = await getSupabase()
    .from("reviews")
    .select("id, ai_check")
    .eq("employee_id", employeeId)
    .not("ai_check", "is", null);
  if (error) throw databaseError("listStoredChecks", error);
  return Object.fromEntries(data.map((r) => [r.id, r.ai_check]));
}

/** One review plus its cached Growth Steps, if the viewer may see it. */
export async function getReviewForGrowth(viewer: Viewer, reviewId: string) {
  const { data, error } = await getSupabase()
    .from("reviews")
    .select(`${REVIEW_COLUMNS}, ai_growth_steps`)
    .eq("id", reviewId)
    .maybeSingle();
  if (error) throw databaseError("getReviewForGrowth", error);
  if (!data) throw new DataAccessError("not_found", "Review not found.");
  await assertCanViewEmployee(viewer, data.employee_id);
  return { review: toReview(data), stored: data.ai_growth_steps as unknown };
}

/** Cache Growth Steps on a review. Only the employee the review is about can trigger this. */
export async function storeGrowthSteps(viewer: Viewer, reviewId: string, steps: Json) {
  const { error } = await getSupabase()
    .from("reviews")
    .update({ ai_growth_steps: steps })
    .eq("id", reviewId)
    .eq("employee_id", viewer.employeeId);
  if (error) throw databaseError("storeGrowthSteps", error);
}
