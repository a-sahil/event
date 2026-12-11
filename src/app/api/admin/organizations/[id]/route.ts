import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handle, HttpError } from "@/lib/http";
import { requireAdmin } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({ active: z.boolean() });

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  const { active } = schema.parse(await req.json());

  const target = await prisma.organization.findUnique({ where: { id } });
  if (!target) throw new HttpError(404, "Organization not found");
  if (target.role !== "ORG") throw new HttpError(403, "Admin accounts can't be changed here");

  await prisma.organization.update({ where: { id }, data: { isActive: active } });
  return NextResponse.json({ ok: true });
});