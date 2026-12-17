"use client";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-slate-500">
        We couldn&apos;t load this page. It&apos;s usually a brief connection problem.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-lg bg-sky-700 px-4 py-2 font-medium text-white hover:bg-sky-800"
      >
        Try again
      </button>
    </div>
  );
}
