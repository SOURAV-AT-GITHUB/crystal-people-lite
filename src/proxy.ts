import { NextResponse, type NextRequest } from "next/server";
import { HOME_PATH, SESSION_COOKIE, unsealSession } from "@/lib/auth/session-token";

// Quick cookie-only check to send people to the right place. Pages and the data layer
// still check the session themselves.
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = await unsealSession(token, process.env.SESSION_SECRET ?? "");
  const home = session ? HOME_PATH[session.role] : "/login";

  const go = (path: string) => NextResponse.redirect(new URL(path, req.url));

  if (pathname === "/") return go(home);
  if (pathname === "/login") return session ? go(home) : NextResponse.next();

  if (!session) return go("/login");
  if (pathname.startsWith("/manager") && session.role !== "manager") return go(home);
  if (pathname.startsWith("/employee") && session.role !== "employee") return go(home);

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/manager/:path*", "/employee/:path*"],
};
