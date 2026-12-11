import { prisma } from "./prisma";

export const ADMIN_PAGE_SIZE = 20;
type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Never trusts the URL: caps the search length and only accepts known filter values. */
export function parseAdminParams(sp: Params, allowed: string[]) {
  const f = one(sp.f);
  return {
    q: one(sp.q).trim().slice(0, 100),
    f: allowed.includes(f) ? f : "",
    page: Math.max(1, Math.floor(Number(one(sp.page))) || 1),
  };
}

export async function getPlatformStats() {
  const [orgs, activeOrgs, events, liveEvents, takenDown, registrations] = await Promise.all([
    prisma.organization.count({ where: { role: "ORG" } }),
    prisma.organization.count({ where: { role: "ORG", isActive: true } }),
    prisma.event.count(),
    prisma.event.count({ where: { status: "PUBLISHED", isTakenDown: false } }),
    prisma.event.count({ where: { isTakenDown: true } }),
    prisma.registration.count(),
  ]);
  return { orgs, activeOrgs, events, liveEvents, takenDown, registrations };
}