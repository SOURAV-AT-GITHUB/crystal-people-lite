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

// Bump when the Growth Steps prompt changes, so steps cached under the old prompt are made again.
export const GROWTH_VERSION = 2;

const storedSchema = growthStepsSchema.extend({ v: z.literal(GROWTH_VERSION) });

export function toStoredSteps(steps: GrowthSteps) {
  return { ...steps, v: GROWTH_VERSION };
}

export function readStoredSteps(value: unknown): GrowthSteps | null {
  const parsed = storedSchema.safeParse(value);
  if (!parsed.success) return null;
  const { steps, questions } = parsed.data;
  return { steps, questions };
}
