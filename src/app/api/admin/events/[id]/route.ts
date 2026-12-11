import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handle, HttpError } from "@/lib/http";
import { requireAdmin } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({ takenDown: z.boolean() });

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  const { takenDown } = schema.parse(await req.json());

  if (!(await prisma.event.findUnique({ where: { id }, select: { id: true } })))
    throw new HttpError(404, "Event not found");

  await prisma.event.update({ where: { id }, data: { isTakenDown: takenDown } });
  return NextResponse.json({ ok: true });
});