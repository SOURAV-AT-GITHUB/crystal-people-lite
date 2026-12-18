"use server";

import { currentMonthKey, isMonthKey } from "@/lib/month";
import { requireViewer } from "@/lib/server/auth";
import { checkConsistency, type ConsistencyResult } from "@/lib/server/consistency";

export async function consistencyAction(month: string): Promise<ConsistencyResult> {
  const viewer = await requireViewer("manager");
  if (!isMonthKey(month) || month > currentMonthKey()) {
    throw new Error("Unknown month");
  }
  return checkConsistency(viewer, month);
}
