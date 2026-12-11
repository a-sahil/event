import { NextResponse } from "next/server";
import { destroySession } from "@/lib/session";


export async function GET(req: Request) {
  await destroySession();
  const to = new URL(req.url).searchParams.get("to") === "admin" ? "/admin/login" : "/login";
  return NextResponse.redirect(new URL(to, req.url));
}