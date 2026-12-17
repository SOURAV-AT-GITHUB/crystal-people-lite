import { redirect } from "next/navigation";

// proxy.ts normally handles "/" first; this is just a fallback.
export default function Home() {
  redirect("/login");
}
