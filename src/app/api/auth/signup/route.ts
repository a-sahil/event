import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";
import { handle, HttpError } from "@/lib/http";
import { signupSchema } from "@/lib/validators";

export const POST = handle(async (req: Request) => {
  const { password, ...data } = signupSchema.parse(await req.json());

  if (await prisma.organization.findUnique({ where: { email: data.email } }))
    throw new HttpError(409, "An account with this email already exists");

  const org = await prisma.organization.create({
    data: { ...data, passwordHash: await bcrypt.hash(password, 12) },
  });

  await createSession({ orgId: org.id, role: org.role });
  return NextResponse.json({ ok: true }, { status: 201 });
});