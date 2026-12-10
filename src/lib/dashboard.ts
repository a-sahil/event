import { prisma } from "./prisma";

export function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function getDashboardData(orgId: string) {
  const today = startOfToday();

  const [totalEvents, activeEvents, totalRegistrations, upcoming, past, recent] =
    await Promise.all([
      prisma.event.count({ where: { orgId } }),
      prisma.event.count({
        where: { orgId, status: "PUBLISHED", isTakenDown: false, date: { gte: today } },
      }),
      prisma.registration.count({ where: { event: { orgId } } }),
      prisma.event.findMany({
        where: { orgId, date: { gte: today }, status: { not: "CANCELLED" } },
        orderBy: { date: "asc" },
        take: 5,
        include: { _count: { select: { registrations: true } } },
      }),
      prisma.event.findMany({
        where: { orgId, date: { lt: today } },
        orderBy: { date: "desc" },
        take: 5,
        include: { _count: { select: { registrations: true } } },
      }),
      prisma.registration.findMany({
        where: { event: { orgId } },
        orderBy: { createdAt: "desc" },
        take: 8,
        include: {
          event: { select: { id: true, name: true } },
          ticket: { select: { name: true } },
        },
      }),
    ]);

  return { totalEvents, activeEvents, totalRegistrations, upcoming, past, recent };
}