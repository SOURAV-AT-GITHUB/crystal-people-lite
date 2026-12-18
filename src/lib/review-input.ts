/**
 * Validation for a manager's review submission. Shared by the form (client) and the data layer
 * (server), so both enforce exactly the same rules.
 */
import { z } from "zod";
import { PLACEHOLDER } from "./coach";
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
    .max(COMMENT_MAX_LENGTH, `Keep it under ${COMMENT_MAX_LENGTH} characters`)
    .refine((text) => !PLACEHOLDER.test(text), "Fill in or remove the [bracketed] part"),
});

export type ReviewInput = z.infer<typeof reviewInputSchema>;

export type ReviewField = "outputQuality" | "attendance" | "teamwork" | "comment";
export type ReviewFieldErrors = Partial<Record<ReviewField, string>>;

// First message per field, e.g. { attendance: "Pick a score", comment: "Write at least 20 characters" }.
export function reviewFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: ReviewFieldErrors = {};
  for (const issue of issues) {
    const key = issue.path.at(-1) as ReviewField;
    errors[key] ??= issue.message;
  }
  return errors;
}

const dimensionKey = z.enum(["outputQuality", "attendance", "teamwork"]);

const followUpSchema = z.object({
  ask: z.string().max(500),
  month: z
    .string()
    .refine(isMonthKey)
    .transform((m) => m as MonthKey),
  addressed: z.boolean(),
  quote: z.string().max(500),
});

/** Follow-ups saved with a review's check (ai_check.followUps), or [] if there are none. */
export function readFollowUps(storedCheck: unknown) {
  const parsed = z.object({ followUps: z.array(followUpSchema) }).safeParse(storedCheck);
  return parsed.success ? parsed.data.followUps : [];
}

// What the Review Coach showed the manager and what they did about it. Saved with the review.
export const coachRecordSchema = z.object({
  status: z.enum(["passed", "edited_after_flags", "overridden", "unavailable"]),
  flagsInitial: z.number().int().min(0).max(50),
  check: z
    .object({
      source: z.enum(["ai", "rules"]),
      dimensions: z
        .array(
          z.object({
            dimension: dimensionKey,
            stance: z.enum(["supports", "contradicts", "not_mentioned"]),
            quote: z.string().max(500),
          }),
        )
        .max(3),
      followUps: z.array(followUpSchema).max(10).default([]),
      issues: z
        .array(
          z.object({
            type: z.enum([
              "mismatch",
              "unexplained_score",
              "follow_up",
              "vague",
              "personality",
              "copy_paste",
              "too_short",
            ]),
            dimension: dimensionKey.nullable(),
            quote: z.string().max(500),
            message: z.string().max(800),
            suggestedScore: z.number().int().min(MIN_SCORE).max(MAX_SCORE).optional(),
            addition: z.string().max(300).optional(),
          }),
        )
        .max(20),
    })
    .nullable(),
});

export type CoachRecord = z.infer<typeof coachRecordSchema>;
