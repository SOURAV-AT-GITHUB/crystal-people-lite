import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LinkPending } from "@/components/link-pending";
import { Change, ScoreBadge, ScoreRow } from "@/components/score";
import { Skeleton, StatCardsSkeleton, TableSkeleton } from "@/components/skeleton";
import { averageScore, DIMENSIONS, type Review } from "@/lib/domain";
import { addMonths, currentMonthKey, formatMonth, isMonthKey, type MonthKey } from "@/lib/month";
import { requireViewer } from "@/lib/server/auth";
import { MIN_REVIEWS_TO_COMPARE } from "@/lib/server/consistency";
import { listTeam } from "@/lib/server/dal/employees";
import { listTeamReviewsBetween } from "@/lib/server/dal/reviews";
import { needsAttention } from "@/lib/stats";
import { CoachImpact } from "./coach-impact";
import { ConsistencyCheck } from "./consistency-check";
import { MonthBody, MonthSwitcher, MonthTransition } from "./month-nav";

export const metadata: Metadata = { title: "Team check-ins" };

export default function ManagerPage({ searchParams }: PageProps<"/manager">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function Dashboard({ searchParams }: Pick<PageProps<"/manager">, "searchParams">) {
  const viewer = await requireViewer("manager");
  const params = await searchParams;

  const thisMonth = currentMonthKey();
  const requested = typeof params.month === "string" ? params.month : "";
  const month: MonthKey = isMonthKey(requested) && requested <= thisMonth ? requested : thisMonth;
  const saved = typeof params.saved === "string" ? params.saved : null;

  const prevMonth = addMonths(month, -1);
  const [team, recent] = await Promise.all([
    listTeam(viewer),
    listTeamReviewsBetween(viewer, addMonths(month, -2), month),
  ]);

  const reviews = recent.filter((r) => r.month === month);
  const byEmployee = new Map(reviews.map((r) => [r.employeeId, r]));
  const prevByEmployee = new Map(
    recent.filter((r) => r.month === prevMonth).map((r) => [r.employeeId, r]),
  );
  const flagged = team
    .map((e) => ({
      employee: e,
      attention: needsAttention(recent.filter((r) => r.employeeId === e.id)),
    }))
    .filter((x) => x.attention !== null);
  const done = team.filter((e) => byEmployee.has(e.id)).length;
  const teamAverage = reviews.length
    ? reviews.reduce((sum, r) => sum + averageScore(r.scores), 0) / reviews.length
    : null;

  return (
    <MonthTransition>
      <div className="space-y-6">
        <DashboardHeader>
          <MonthSwitcher month={month} thisMonth={thisMonth} />
        </DashboardHeader>
        <MonthBody>
          <DashboardBody>
            {saved && (
              <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
                Review for <strong>{saved}</strong> saved.
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <Stat label="Reviewed" value={`${done} / ${team.length}`}>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-sky-600"
                    style={{ width: `${team.length ? (done / team.length) * 100 : 0}%` }}
                  />
                </div>
              </Stat>
              <Stat label="Still to review" value={String(team.length - done)} />
              <Stat
                label="Team average"
                value={teamAverage === null ? "—" : teamAverage.toFixed(1)}
              />
            </div>

            {reviews.length > 0 && <CoachImpact reviews={reviews} />}

            {reviews.length >= MIN_REVIEWS_TO_COMPARE && (
              <ConsistencyCheck key={month} month={month} monthLabel={formatMonth(month)} />
            )}

            {flagged.length > 0 && (
              <section className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                <h2 className="font-medium">Needs attention</h2>
                <p className="text-sm text-slate-500">
                  Based on each person&apos;s latest review: any score of 2 or less, or a clear
                  drop.
                </p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {flagged.map(({ employee, attention }) => (
                    <li key={employee.id}>
                      <Link
                        href={`/manager/review/${employee.id}?month=${month}`}
                        className="block rounded-lg bg-white px-3 py-2 ring-1 ring-amber-200 transition hover:ring-amber-400"
                      >
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            {employee.name}
                            <LinkPending className="text-amber-600" />
                          </span>
                          <span className="text-xs text-slate-500">
                            {formatMonth(attention!.latest.month, "short")}
                          </span>
                        </span>
                        <span className="block text-sm text-amber-800">
                          {attention!.reasons.join(" · ")}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3 font-medium">Employee</th>
                    <th className="hidden px-4 py-3 font-medium md:table-cell">
                      {DIMENSIONS.map((d) => d.label.split(" ")[0]).join(" · ")}
                    </th>
                    <th className="px-4 py-3 font-medium">Avg</th>
                    <th className="hidden px-4 py-3 font-medium sm:table-cell">vs last month</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {team.map((employee) => (
                    <TeamRow
                      key={employee.id}
                      id={employee.id}
                      name={employee.name}
                      jobTitle={employee.jobTitle}
                      month={month}
                      review={byEmployee.get(employee.id)}
                      previous={prevByEmployee.get(employee.id)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </DashboardBody>
        </MonthBody>
      </div>
    </MonthTransition>
  );
}

function DashboardHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Team check-ins</h1>
        <p className="mt-1 text-slate-500">Score each person 1–5 and leave a comment.</p>
      </div>
      {children}
    </div>
  );
}

function DashboardBody({ children }: { children: React.ReactNode }) {
  return <div className="space-y-6">{children}</div>;
}

function TeamRow({
  id,
  name,
  jobTitle,
  month,
  review,
  previous,
}: {
  id: string;
  name: string;
  jobTitle: string;
  month: MonthKey;
  review?: Review;
  previous?: Review;
}) {
  const avg = review ? averageScore(review.scores) : null;
  const change = review && previous ? avg! - averageScore(previous.scores) : null;
  const href = `/manager/review/${id}?month=${month}`;

  return (
    <tr className="hover:bg-slate-50/60">
      <td className="px-4 py-3">
        <p className="font-medium">{name}</p>
        <p className="text-xs text-slate-500">{jobTitle}</p>
      </td>
      <td className="hidden px-4 py-3 md:table-cell">
        {review ? <ScoreRow scores={review.scores} /> : <span className="text-slate-400">—</span>}
      </td>
      <td className="px-4 py-3">
        {avg === null ? (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
            Pending
          </span>
        ) : (
          <ScoreBadge score={avg} />
        )}
      </td>
      <td className="hidden px-4 py-3 sm:table-cell">
        <Change value={change} />
      </td>
      <td className="px-4 py-3 text-right">
        <Link
          href={href}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
            review
              ? "text-slate-600 hover:bg-slate-100"
              : "bg-sky-700 font-medium text-white hover:bg-sky-800"
          }`}
        >
          <LinkPending />
          {review ? "Edit" : "Review"}
        </Link>
      </td>
    </tr>
  );
}

function Stat({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      {children}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <DashboardHeader>
        <Skeleton className="h-10 w-56 rounded-xl" />
      </DashboardHeader>
      <StatCardsSkeleton />
      <TableSkeleton />
    </div>
  );
}
