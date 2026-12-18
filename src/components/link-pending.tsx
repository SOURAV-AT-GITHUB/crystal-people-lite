"use client";

import { useLinkStatus } from "next/link";
import { Spinner } from "./skeleton";

// Put inside a <Link>: shows a small spinner while that navigation is in flight.
// Always rendered and faded in, so the link doesn't change size.
export function LinkPending({ className = "" }: { className?: string }) {
  const { pending } = useLinkStatus();
  return (
    <Spinner
      className={`transition-opacity ${pending ? "opacity-100" : "w-0 border-0 opacity-0"} ${className}`}
    />
  );
}
