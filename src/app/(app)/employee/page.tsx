import type { Metadata } from "next";
import { Suspense } from "react";
import { Change, ScoreBadge } from "@/components/score";
import { Skeleton, StatCardsSkeleton } from "@/components/skeleton";
import { averageScore, DIMENSIONS, type Review } from "@/lib/domain";
import type { FollowUp } from "@/lib/coach";
import { readStoredSteps, type GrowthSteps as Steps } from "@/lib/growth";
import { formatMonth } from "@/lib/month";
import { readFollowUps } from "@/lib/review-input";
import { requireViewer } from "@/lib/server/auth";
import { getEmployee } from "@/lib/server/dal/employees";
import {
  listReviewsForEmployee,
  listStoredChecks,
  listStoredGrowthSteps,
} from "@/lib/server/dal/reviews";
import { summarize } from "@/lib/stats";
import { GrowthSteps } from "./growth-steps";
import { ScoreChart } from "./score-chart";

export const metadata: Metadata = { title: "My reviews" };

export default function EmployeePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MyReviews />
    </Suspense>
  );
}

async function MyReviews() {
  const viewer = await requireViewer("employee");
  const [me, reviews, stored, checks] = await Promise.all([
    getEmployee(viewer, viewer.employeeId),
    listReviewsForEmployee(viewer, viewer.employeeId),
    listStoredGrowthSteps(viewer, viewer.employeeId),
    listStoredChecks(viewer, viewer.employeeId),
  ]);
  const summary = summarize(reviews);
  const firstName = me.name.split(" ")[0];

  if (!summary) {
    return (
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Hi {firstName}</h1>
        <p className="mt-2 text-slate-500">No reviews yet. Your first one will show up here.</p>
      </div>
    );
  }

  const chartData = [...reviews].reverse().map((r) => ({
    month: formatMonth(r.month, "short"),
    ...r.scores,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Hi {firstName}</h1>
        <p className="mt-1 text-slate-500">
          Your monthly check-ins, latest first. Scores go from 1 (poor) to 5 (excellent).
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Latest average</p>
          <div className="mt-1 flex items-baseline gap-3">
            <p className="text-2xl font-semibold tabular-nums">
              {summary.latestAverage.toFixed(1)}
            </p>
            <span className="text-sm">
              <Change value={summary.change} />
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">{formatMonth(reviews[0].month)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Strongest area</p>
          <p className="mt-1 text-lg font-semibold">{summary.strongest.label}</p>
          <p className="text-xs text-slate-500">
            Avg {summary.strongest.average} over the last {summary.months} months
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Area to work on</p>
          <p className="mt-1 text-lg font-semibold">{summary.weakest.label}</p>
          <p className="text-xs text-slate-500">
            Avg {summary.weakest.average} over the last {summary.months} months
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-semibold">Score trend</h2>
          <p className="text-sm text-slate-500">
            {summary.areas
              .filter((a) => a.change !== 0)
              .map((a) => `${a.label} ${a.change > 0 ? "up" : "down"} ${Math.abs(a.change)}`)
              .join(" · ") || "Steady over the last few months"}
          </p>
        </div>
        <div className="mt-4">
          <ScoreChart data={chartData} />
        </div>
      </section>

      <section>
        <h2 className="font-semibold">Timeline</h2>
        <ol className="relative mt-4 space-y-6 border-l border-slate-200 pl-6">
          {reviews.map((review, i) => (
            <TimelineItem
              key={review.id}
              review={review}
              previous={reviews[i + 1]}
              steps={readStoredSteps(stored[review.id])}
              followUps={readFollowUps(checks[review.id])}
              autoSteps={i === 0}
            />
          ))}
        </ol>
      </section>
    </div>
  );
}

function TimelineItem({
  review,
  previous,
  steps,
  followUps,
  autoSteps,
}: {
  review: Review;
  previous?: Review;
  steps: Steps | null;
  followUps: FollowUp[];
  autoSteps: boolean;
}) {
  const avg = averageScore(review.scores);
  const change = previous ? avg - averageScore(previous.scores) : null;

  return (
    <li className="relative">
      <span className="absolute top-1.5 -left-[31px] h-3 w-3 rounded-full border-2 border-white bg-sky-600 ring-1 ring-sky-200" />
      <article className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold">{formatMonth(review.month)}</h3>
            <p className="text-xs text-slate-500">
              Reviewed{" "}
              {new Date(review.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                timeZone: "Asia/Kolkata",
              })}
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Change value={change} />
            <ScoreBadge score={avg} label="Average" />
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-2">
          {DIMENSIONS.map((d) => (
            <div key={d.key} className="rounded-lg bg-slate-50 px-3 py-2">
              <dt className="text-xs text-slate-500">{d.label}</dt>
              <dd className="text-lg font-semibold tabular-nums">{review.scores[d.key]}</dd>
            </div>
          ))}
        </dl>

        <blockquote className="mt-4 border-l-2 border-sky-200 pl-3 text-slate-700">
          {review.comment}
        </blockquote>

        {followUps.length > 0 && (
          <div className="mt-4 rounded-lg bg-slate-50 px-3 py-2.5 text-sm">
            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              Following up on {formatMonth(followUps[0].month)}
            </p>
            <ul className="mt-1.5 space-y-1.5">
              {followUps.map((f) => (
                <li key={f.ask} className="flex gap-2">
                  <span className={f.addressed ? "text-emerald-600" : "text-slate-400"}>
                    {f.addressed ? "✓" : "–"}
                  </span>
                  <span className="text-slate-700">
                    {f.ask}
                    <span className="block text-xs text-slate-500">
                      {f.addressed ? <>“{f.quote}”</> : "Not mentioned in this review"}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <GrowthSteps key={review.updatedAt} reviewId={review.id} initial={steps} auto={autoSteps} />
      </article>
    </li>
  );
}

function PageSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true">
      <div className="space-y-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <StatCardsSkeleton />
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="mt-4 h-64 rounded-lg" />
      </section>
      <div className="space-y-4">
        <Skeleton className="h-5 w-24" />
        {[0, 1].map((i) => (
          <div key={i} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex justify-between">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-6 w-20" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        ))}
      </div>
    </div>
  );
}
