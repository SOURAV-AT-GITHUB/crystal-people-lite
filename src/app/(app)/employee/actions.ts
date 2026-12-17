"use server";

import type { GrowthSteps } from "@/lib/growth";
import { requireViewer } from "@/lib/server/auth";
import { DataAccessError } from "@/lib/server/dal/errors";
import { getGrowthSteps } from "@/lib/server/growth";

export async function growthStepsAction(reviewId: string): Promise<GrowthSteps | null> {
  const viewer = await requireViewer("employee");
  try {
    return await getGrowthSteps(viewer, reviewId);
  } catch (err) {
    if (err instanceof DataAccessError) return null;
    throw err;
  }
}
