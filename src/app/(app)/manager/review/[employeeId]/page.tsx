import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LinkPending } from "@/components/link-pending";
import { ScoreRow } from "@/components/score";
import { Skeleton } from "@/components/skeleton";
import { currentMonthKey, formatMonth, isMonthKey, type MonthKey } from "@/lib/month";
import { requireViewer } from "@/lib/server/auth";
import { getEmployee } from "@/lib/server/dal/employees";
import { DataAccessError } from "@/lib/server/dal/errors";
import { getReview, listRecentReviews } from "@/lib/server/dal/reviews";
import { findAsks } from "@/lib/stats";
import { ReviewForm } from "./review-form";

export const metadata: Metadata = { title: "Write review" };

export default function ReviewPage(props: PageProps<"/manager/review/[employeeId]">) {
  return (
    <Suspense fallback={<ReviewSkeleton />}>
      <ReviewEditor {...props} />
    </Suspense>
  );
}

async function ReviewEditor({ params, searchParams }: PageProps<"/manager/review/[employeeId]">) {
  const viewer = await requireViewer("manager");
  const { employeeId } = await params;
  const query = await searchParams;

  const thisMonth = currentMonthKey();
  const requested = typeof query.month === "string" ? query.month : "";
  const month: MonthKey = isMonthKey(requested) && requested <= thisMonth ? requested : thisMonth;

  let employee;
  try {
    employee = await getEmployee(viewer, employeeId);
  } catch (err) {
    if (err instanceof DataAccessError) notFound();
    throw err;
  }

  const [existing, history] = await Promise.all([
    getReview(viewer, employeeId, month),
    listRecentReviews(viewer, employeeId, month, 3),
  ]);

  return (
    <div className="space-y-6">
      <Link
        href={`/manager?month=${month}`}
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800"
      >
        ← Back to team
        <LinkPending />
      </Link>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{employee.name}</h1>
        <p className="mt-1 text-slate-500">
          {employee.jobTitle} · {employee.department} · {formatMonth(month)} review
          {existing && <span className="ml-2 text-amber-700">(editing)</span>}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <ReviewForm
            // Next keeps this page alive between visits (React <Activity>), so the form would keep
            // its old state. Keying on the saved version makes it start again from the server's
            // data whenever the review changes, e.g. right after it is saved.
            key={`${employeeId}-${month}-${existing?.updatedAt ?? "new"}`}
            employeeId={employeeId}
            month={month}
            initialScores={existing?.scores}
            initialComment={existing?.comment}
          />
        </section>

        <aside className="space-y-3">
          {history[0] && findAsks(history[0].comment).length > 0 && (
            <section className="rounded-xl border border-sky-200 bg-sky-50/60 p-4">
              <h2 className="text-sm font-semibold text-sky-900">
                You asked for this in {formatMonth(history[0].month)}
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                {findAsks(history[0].comment).map((ask) => (
                  <li key={ask}>{ask}</li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-slate-500">
                Did it happen? Worth saying in your comment.
              </p>
            </section>
          )}

          <h2 className="text-sm font-medium tracking-wide text-slate-500 uppercase">
            Previous reviews
          </h2>
          {history.length === 0 && (
            <p className="text-sm text-slate-500">No earlier reviews for {employee.name}.</p>
          )}
          {history.map((review) => (
            <article key={review.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{formatMonth(review.month)}</p>
                <ScoreRow scores={review.scores} />
              </div>
              <p className="mt-2 text-sm text-slate-600">{review.comment}</p>
            </article>
          ))}
        </aside>
      </div>
    </div>
  );
}

function ReviewSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <Skeleton className="h-4 w-28" />
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-64" />
              <div className="grid grid-cols-5 gap-2 pt-1">
                {[0, 1, 2, 3, 4].map((j) => (
                  <Skeleton key={j} className="h-14 rounded-lg" />
                ))}
              </div>
            </div>
          ))}
          <div className="space-y-2">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-36 rounded-lg" />
          </div>
          <Skeleton className="h-10 w-36 rounded-lg" />
        </section>
        <aside className="space-y-3">
          <Skeleton className="h-28 rounded-xl" />
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </aside>
      </div>
    </div>
  );
}
