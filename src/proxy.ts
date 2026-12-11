import { NextRequest, NextResponse } from "next/server";
import { verifyToken, COOKIE } from "@/lib/session";

export async function proxy(req: NextRequest) {
  const session = await verifyToken(req.cookies.get(COOKIE)?.value);
  const isAdmin = session?.role === "ADMIN";
  const { pathname } = req.nextUrl;
  const go = (path: string) => NextResponse.redirect(new URL(path, req.url));

  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") return isAdmin ? go("/admin") : NextResponse.next();
    return isAdmin ? NextResponse.next() : go("/admin/login");
  }

  if (pathname.startsWith("/dashboard")) {
    if (!session) return go("/login");
    if (isAdmin) return go("/admin"); // admins don't have an org dashboard
  }

  if ((pathname === "/login" || pathname === "/signup") && session)
    return go(isAdmin ? "/admin" : "/dashboard");

  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/admin/:path*", "/login", "/signup"] };