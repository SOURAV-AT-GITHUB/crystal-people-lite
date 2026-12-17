import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="text-center">
        <p className="text-sm font-medium text-sky-700">404</p>
        <h1 className="mt-2 text-2xl font-semibold">Page not found</h1>
        <p className="mt-2 text-slate-500">It may have moved, or you may not have access to it.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-sky-700 px-4 py-2 font-medium text-white hover:bg-sky-800"
        >
          Go home
        </Link>
      </div>
    </main>
  );
}
