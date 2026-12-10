import { prisma } from "./prisma";
import { getSession } from "./session";
import { HttpError } from "./http";

/** Use at the top of every org API route. Always re-checks the DB. */
export async function requireOrg() {
  const session = await getSession();
  if (!session) throw new HttpError(401, "Please log in");
  const org = await prisma.organization.findUnique({ where: { id: session.orgId } });
  if (!org || !org.isActive) throw new HttpError(401, "Account unavailable");
  return org;
}

/** Ownership check: an org can only touch its own event. */
export async function requireOwnedEvent(eventId: string) {
  const org = await requireOrg();
  const event = await prisma.event.findFirst({ where: { id: eventId, orgId: org.id } });
  if (!event) throw new HttpError(404, "Event not found"); // 404, not 403: don't reveal existence
  return { org, event };
}

export async function requireAdmin() {
  const org = await requireOrg();
  if (org.role !== "ADMIN") throw new HttpError(403, "Forbidden");
  return org;
}

export async function getCurrentOrg() {
  const session = await getSession();
  if (!session) return null;
  const org = await prisma.organization.findUnique({ where: { id: session.orgId } });
  return org && org.isActive ? org : null;
}

export async function getOwnedEvent(eventId: string) {
  const org = await getCurrentOrg();
  if (!org) return null;
  return prisma.event.findFirst({ where: { id: eventId, orgId: org.id } });
}