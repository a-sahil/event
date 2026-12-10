import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/http";
import { requireOwnedEvent } from "@/lib/auth";
import { eventSchema } from "@/lib/validators";
import { toEventData } from "@/lib/events";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  const { event } = await requireOwnedEvent(id);
  const input = eventSchema.parse(await req.json());
  await prisma.event.update({ where: { id: event.id }, data: toEventData(input) }); // slug untouched
  return NextResponse.json({ ok: true });
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  const { event } = await requireOwnedEvent(id);
  await prisma.event.delete({ where: { id: event.id } }); // cascades to fields, tickets, registrations
  return NextResponse.json({ ok: true });
});