import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET);
export const COOKIE = "session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export type Session = { orgId: string; role: "ORG" | "ADMIN" };

export async function verifyToken(token?: string): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return { orgId: payload.orgId as string, role: payload.role as Session["role"] };
  } catch {
    return null;
  }
}

export async function createSession(s: Session) {
  const token = await new SignJWT({ ...s })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function getSession() {
  return verifyToken((await cookies()).get(COOKIE)?.value);
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}