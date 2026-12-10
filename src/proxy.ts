import { NextRequest, NextResponse } from "next/server";
import { verifyToken, COOKIE } from "@/lib/session";

export async function proxy(req: NextRequest) {
  const session = await verifyToken(req.cookies.get(COOKIE)?.value);
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/dashboard") && !session)
    return NextResponse.redirect(new URL("/login", req.url));

  if ((pathname === "/login" || pathname === "/signup") && session)
    return NextResponse.redirect(new URL("/dashboard", req.url));

  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/login", "/signup"] };