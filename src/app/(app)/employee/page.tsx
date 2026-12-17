import { Suspense } from "react";
import { requireViewer } from "@/lib/server/auth";
import { listReviewsForEmployee } from "@/lib/server/dal/reviews";

export default function EmployeePage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading your reviews…</p>}>
      <MyReviews />
    </Suspense>
  );
}

async function MyReviews() {
  const viewer = await requireViewer("employee");
  const reviews = await listReviewsForEmployee(viewer, viewer.employeeId);

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">My reviews</h1>
      <p className="mt-1 text-slate-500">{reviews.length} monthly reviews</p>
    </div>
  );
}
