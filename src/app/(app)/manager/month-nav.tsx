"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useState, useTransition } from "react";
import { Spinner, StatCardsSkeleton, TableSkeleton } from "@/components/skeleton";
import { addMonths, formatMonth, type MonthKey } from "@/lib/month";

// Changing ?month= re-renders the same page, so React keeps the old month on screen until the
// new one is ready. This shares the pending state between the switcher and the content below,
// so the content can show a skeleton straight away.
const MonthPending = createContext<{
  pending: boolean;
  target: MonthKey | null;
  go: (month: MonthKey) => void;
}>({ pending: false, target: null, go: () => {} });

export function MonthTransition({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [target, setTarget] = useState<MonthKey | null>(null);

  function go(month: MonthKey) {
    setTarget(month);
    startTransition(() => router.push(`/manager?month=${month}`));
  }

  return <MonthPending value={{ pending, target, go }}>{children}</MonthPending>;
}

export function MonthSwitcher({ month, thisMonth }: { month: MonthKey; thisMonth: MonthKey }) {
  const { pending, target, go } = use(MonthPending);
  const shown = pending && target ? target : month;
  const prev = addMonths(shown, -1);
  const next = addMonths(shown, 1);
  const buttonClass =
    "rounded-lg px-3 py-1.5 text-slate-600 transition hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent";

  return (
    <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 text-sm">
      <button
        type="button"
        onClick={() => go(prev)}
        className={buttonClass}
        aria-label="Previous month"
      >
        ←
      </button>
      <span className="flex min-w-36 items-center justify-center gap-2 font-medium">
        {formatMonth(shown)}
        {pending && <Spinner className="text-sky-600" />}
      </span>
      <button
        type="button"
        onClick={() => go(next)}
        disabled={next > thisMonth}
        className={buttonClass}
        aria-label="Next month"
      >
        →
      </button>
    </div>
  );
}

export function MonthBody({ children }: { children: React.ReactNode }) {
  const { pending } = use(MonthPending);
  if (!pending) return children;
  return (
    <div className="space-y-6" aria-busy="true">
      <StatCardsSkeleton />
      <TableSkeleton />
    </div>
  );
}
