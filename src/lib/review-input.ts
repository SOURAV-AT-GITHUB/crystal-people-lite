/**
 * Validation for a manager's review submission. Shared by the form (client) and the data layer
 * (server), so both enforce exactly the same rules.
 */
import { z } from "zod";
import { MAX_SCORE, MIN_SCORE } from "./domain";
import { isMonthKey, type MonthKey } from "./month";

export const COMMENT_MIN_LENGTH = 20;
export const COMMENT_MAX_LENGTH = 2000;

const score = z
  .number({ error: "Pick a score" })
  .int()
  .min(MIN_SCORE, `Scores go from ${MIN_SCORE} to ${MAX_SCORE}`)
  .max(MAX_SCORE, `Scores go from ${MIN_SCORE} to ${MAX_SCORE}`);

export const reviewInputSchema = z.object({
  employeeId: z.uuid("Unknown employee"),
  month: z
    .string()
    .refine(isMonthKey, "Month must look like 2026-12")
    .transform((m) => m as MonthKey),
  scores: z.object({
    outputQuality: score,
    attendance: score,
    teamwork: score,
  }),
  comment: z
    .string()
    .trim()
    .min(COMMENT_MIN_LENGTH, `Write at least ${COMMENT_MIN_LENGTH} characters`)
    .max(COMMENT_MAX_LENGTH, `Keep it under ${COMMENT_MAX_LENGTH} characters`),
});

export type ReviewInput = z.infer<typeof reviewInputSchema>;
