/**
 * Turn database rows into the app's domain types, keeping only the fields pages need.
 * AI columns are left out here; the AI features expose them through their own functions.
 */
import type { AiCheckStatus, Employee, Review } from "@/lib/domain";
import { dateToMonthKey } from "@/lib/month";
import type { EmployeeRow, ReviewRow } from "../database.types";

const AI_CHECK_STATUSES: readonly AiCheckStatus[] = [
  "passed",
  "edited_after_flags",
  "overridden",
  "unavailable",
];

export const EMPLOYEE_COLUMNS = "id, username, name, role, department, is_manager" as const;

export const REVIEW_COLUMNS =
  "id, employee_id, manager_id, review_month, output_quality, attendance, teamwork, comment, ai_check_status, created_at, updated_at" as const;

export function toEmployee(
  row: Pick<EmployeeRow, "id" | "username" | "name" | "role" | "department" | "is_manager">,
): Employee {
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    jobTitle: row.role,
    department: row.department,
    isManager: row.is_manager,
  };
}

export function toReview(
  row: Pick<
    ReviewRow,
    | "id"
    | "employee_id"
    | "manager_id"
    | "review_month"
    | "output_quality"
    | "attendance"
    | "teamwork"
    | "comment"
    | "ai_check_status"
    | "created_at"
    | "updated_at"
  >,
): Review {
  const status = row.ai_check_status as AiCheckStatus | null;
  return {
    id: row.id,
    employeeId: row.employee_id,
    managerId: row.manager_id,
    month: dateToMonthKey(row.review_month),
    scores: {
      outputQuality: row.output_quality,
      attendance: row.attendance,
      teamwork: row.teamwork,
    },
    comment: row.comment,
    aiCheckStatus: status && AI_CHECK_STATUSES.includes(status) ? status : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
