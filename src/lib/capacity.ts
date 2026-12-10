import { prisma } from "./prisma";
import type { Prisma } from "@prisma/client";

type EventLike = {
  status: string; isTakenDown: boolean; registrationClosed: boolean; date: Date;
  maxRegistrations: number | null; regStartsAt: Date | null; regEndsAt: Date | null;
};
type TicketLike = { id: string; name: string; description: string | null; quantity: number; sold: number };

/** Pure function, so it is easy to unit test later (bonus). */
export function computeRegState(event: EventLike, tickets: TicketLike[], now = new Date()) {
  const totalSold = tickets.reduce((s, t) => s + t.sold, 0);
  const overallLeft = event.maxRegistrations === null ? Infinity : Math.max(event.maxRegistrations - totalSold, 0);

  const categories = tickets.map((t) => ({
    ...t,
    remaining: Math.max(Math.min(t.quantity - t.sold, overallLeft), 0),
  }));
  const remaining = Math.min(overallLeft, categories.reduce((s, c) => s + Math.max(c.quantity - c.sold, 0), 0));

  const todayUtc = new Date(now);
  todayUtc.setUTCHours(0, 0, 0, 0);

  let reason: string | null = null;
  if (event.status === "CANCELLED") reason = "This event has been cancelled";
  else if (event.isTakenDown || event.status !== "PUBLISHED") reason = "Registrations are not open";
  else if (event.registrationClosed) reason = "Registrations are closed";
  else if (event.date < todayUtc) reason = "This event has ended";
  else if (event.regStartsAt && now < event.regStartsAt) reason = "Registrations have not opened yet";
  else if (event.regEndsAt && now > event.regEndsAt) reason = "The registration period has ended";
  else if (remaining <= 0) reason = "Sold out";

  return { open: reason === null, reason, totalSold, remaining, categories };
}

export async function loadRegState(eventId: string, db: Prisma.TransactionClient = prisma) {
  const [event, tickets, counts] = await Promise.all([
    db.event.findUniqueOrThrow({ where: { id: eventId } }),
    db.ticketCategory.findMany({ where: { eventId }, orderBy: { id: "asc" } }),
    db.registration.groupBy({ by: ["ticketCategoryId"], where: { eventId }, _count: { _all: true } }),
  ]);
  const sold = new Map(counts.map((c) => [c.ticketCategoryId, c._count._all]));
  const state = computeRegState(event, tickets.map((t) => ({ ...t, sold: sold.get(t.id) ?? 0 })));
  return { event, ...state };
}