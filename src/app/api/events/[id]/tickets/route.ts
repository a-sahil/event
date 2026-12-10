import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handle, HttpError } from "@/lib/http";
import { requireOwnedEvent } from "@/lib/auth";
import { ticketsSchema } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  const { event } = await requireOwnedEvent(id);
  const input = ticketsSchema.parse(await req.json());

  await prisma.$transaction(async (tx) => {
    const existing = await tx.ticketCategory.findMany({
      where: { eventId: event.id },
      include: { _count: { select: { registrations: true } } },
    });
    const byId = new Map(existing.map((c) => [c.id, c]));
    const keep = new Set<string>();

    for (const c of input.categories) {
      if (!c.id) continue;
      const cur = byId.get(c.id); // must belong to THIS event
      if (!cur) throw new HttpError(400, "Unknown ticket category");
      if (c.quantity < cur._count.registrations)
        throw new HttpError(409, `"${cur.name}" already has ${cur._count.registrations} registrations, so its quantity can't go lower`);
      keep.add(c.id);
    }
    for (const cur of existing)
      if (!keep.has(cur.id) && cur._count.registrations > 0)
        throw new HttpError(409, `"${cur.name}" has registrations and can't be removed`);

    const total = await tx.registration.count({ where: { eventId: event.id } });
    if (input.maxRegistrations !== null && input.maxRegistrations < total)
      throw new HttpError(409, `There are already ${total} registrations, so the maximum can't be lower`);

    await tx.ticketCategory.deleteMany({ where: { eventId: event.id, id: { notIn: [...keep] } } });
    for (const c of input.categories) {
      const data = { name: c.name, description: c.description || null, quantity: c.quantity };
      if (c.id) await tx.ticketCategory.update({ where: { id: c.id }, data });
      else await tx.ticketCategory.create({ data: { ...data, eventId: event.id } });
    }
    await tx.event.update({
      where: { id: event.id },
      data: {
        maxRegistrations: input.maxRegistrations,
        regStartsAt: input.regStartsAt ? new Date(input.regStartsAt) : null,
        regEndsAt: input.regEndsAt ? new Date(input.regEndsAt) : null,
      },
    });
  });

  return NextResponse.json({ ok: true });
});