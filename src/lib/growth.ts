import { z } from "zod";
import { quoteIsIn } from "./coach";

const dimension = z.enum(["outputQuality", "attendance", "teamwork"]);

export const growthStepsSchema = z.object({
  steps: z
    .array(
      z.object({
        dimension,
        action: z.string().min(1).max(300),
        evidence: z.string(),
      }),
    )
    .max(5),
  questions: z.array(z.string().min(1).max(300)).max(3),
});

export type GrowthSteps = z.infer<typeof growthStepsSchema>;

// Keep only steps that point at real words in the manager's comment.
export function verifyGrowthSteps(answer: GrowthSteps, comment: string): GrowthSteps {
  return {
    steps: answer.steps.filter((s) => quoteIsIn(comment, s.evidence)).slice(0, 3),
    questions: answer.questions.slice(0, 2),
  };
}

export function readStoredSteps(value: unknown): GrowthSteps | null {
  const parsed = growthStepsSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
