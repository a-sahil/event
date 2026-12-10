import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/http";
import { requireOwnedEvent } from "@/lib/auth";
import { pageConfigSchema } from "@/lib/page-config";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  const { event } = await requireOwnedEvent(id);
  const config = pageConfigSchema.parse(await req.json()); // strips unknown keys, enforces https/Cloudinary URLs
  await prisma.event.update({ where: { id: event.id }, data: { pageConfig: config as Prisma.InputJsonValue } });
  return NextResponse.json({ ok: true });
});