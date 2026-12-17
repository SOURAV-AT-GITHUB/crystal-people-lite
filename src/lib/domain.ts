/**
 * Shared domain types. Safe to import from both server and client code: nothing here touches the
 * database or secrets. These are the only shapes pages and components should receive.
 */
import type { MonthKey } from "./month";

export const DIMENSIONS = [
  { key: "outputQuality", label: "Output Quality" },
  { key: "attendance", label: "Attendance" },
  { key: "teamwork", label: "Teamwork" },
] as const;

export type DimensionKey = (typeof DIMENSIONS)[number]["key"];

export type Scores = Record<DimensionKey, number>;

export const MIN_SCORE = 1;
export const MAX_SCORE = 5;

export type Role = "manager" | "employee";

/** The signed-in person, as the data layer sees them. */
export type Viewer = {
  employeeId: string;
  role: Role;
};

export type Employee = {
  id: string;
  username: string;
  name: string;
  jobTitle: string;
  department: string;
  isManager: boolean;
};

export type AiCheckStatus = "passed" | "edited_after_flags" | "overridden" | "unavailable";

export type Review = {
  id: string;
  employeeId: string;
  managerId: string;
  month: MonthKey;
  scores: Scores;
  comment: string;
  aiCheckStatus: AiCheckStatus | null;
  createdAt: string;
  updatedAt: string;
};

export function averageScore(scores: Scores): number {
  const values = DIMENSIONS.map((d) => scores[d.key]);
  return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
}
