import { prisma } from "./prisma";
import { getSession } from "./session";
import { HttpError } from "./http";


async function loadAccount() {
  const session = await getSession();
  if (!session) return null;
  const acc = await prisma.organization.findUnique({ where: { id: session.orgId } });
  return acc && acc.isActive ? acc : null;
}

export async function requireOrg() {
  const acc = await loadAccount();
  if (!acc) throw new HttpError(401, "Please log in");
  if (acc.role !== "ORG") throw new HttpError(403, "Forbidden");
  return acc;
}


export async function requireOwnedEvent(eventId: string) {
  const org = await requireOrg();
  const event = await prisma.event.findFirst({ where: { id: eventId, orgId: org.id } });
  if (!event) throw new HttpError(404, "Event not found");
  return { org, event };
}

export async function requireAdmin() {
  const acc = await loadAccount();
  if (!acc) throw new HttpError(401, "Please log in");
  if (acc.role !== "ADMIN") throw new HttpError(403, "Forbidden");
  return acc;
}


export async function getCurrentOrg() {
  const acc = await loadAccount();
  return acc && acc.role === "ORG" ? acc : null;
}

export async function getCurrentAdmin() {
  const acc = await loadAccount();
  return acc && acc.role === "ADMIN" ? acc : null;
}

export async function getOwnedEvent(eventId: string) {
  const org = await getCurrentOrg();
  if (!org) return null;
  return prisma.event.findFirst({ where: { id: eventId, orgId: org.id } });
}