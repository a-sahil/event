import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";
import { handle, HttpError } from "@/lib/http";
import { loginSchema } from "@/lib/validators";

export const POST = handle(async (req: Request) => {
  const { email, password } = loginSchema.parse(await req.json());
  const acc = await prisma.organization.findUnique({ where: { email } });
  const valid = acc && (await bcrypt.compare(password, acc.passwordHash));

  // One message for every failure: wrong password, not an admin, or deactivated
  if (!acc || !valid || acc.role !== "ADMIN" || !acc.isActive)
    throw new HttpError(401, "Invalid email or password");

  await createSession({ orgId: acc.id, role: acc.role });
  return NextResponse.json({ ok: true });
});