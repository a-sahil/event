import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";
import { handle, HttpError } from "@/lib/http";
import { loginSchema } from "@/lib/validators";

export const POST = handle(async (req: Request) => {
  const { email, password } = loginSchema.parse(await req.json());
  const org = await prisma.organization.findUnique({ where: { email } });

  // Same message for "no user" and "wrong password" so emails can't be probed
  const valid = org && (await bcrypt.compare(password, org.passwordHash));
  if (!org || !valid) throw new HttpError(401, "Invalid email or password");
  if (!org.isActive) throw new HttpError(403, "This account has been deactivated");
  if (org.role !== "ORG") throw new HttpError(401, "Invalid email or password"); // admins use /admin/login

  await createSession({ orgId: org.id, role: org.role });
  return NextResponse.json({ ok: true });
});