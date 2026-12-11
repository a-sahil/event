import type { FormField, Prisma } from "@prisma/client";

export type Filters = { q: string; ticket: string; from: string; to: string };
type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

function isDay(s: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/** Never trusts the URL: trims, caps lengths and drops invalid dates. */
export function parseFilters(sp: Params): Filters {
  const from = one(sp.from);
  const to = one(sp.to);
  return {
    q: one(sp.q).trim().slice(0, 100),
    ticket: one(sp.ticket).slice(0, 40),
    from: isDay(from) ? from : "",
    to: isDay(to) ? to : "",
  };
}

export function buildWhere(eventId: string, f: Filters): Prisma.RegistrationWhereInput {
  // eventId is always part of the filter, so nothing here can reach another event's data
  const where: Prisma.RegistrationWhereInput = { eventId };
  if (f.q)
    where.OR = (["name", "email", "phone", "code"] as const).map((k) => ({
      [k]: { contains: f.q, mode: "insensitive" as const },
    }));
  if (f.ticket) where.ticketCategoryId = f.ticket;
  if (f.from || f.to) {
    const range: Prisma.DateTimeFilter = {};
    if (f.from) range.gte = new Date(`${f.from}T00:00:00.000Z`);
    if (f.to) range.lt = new Date(new Date(`${f.to}T00:00:00.000Z`).getTime() + 86_400_000); // include the whole "to" day
    where.createdAt = range;
  }
  return where;
}

export function toQuery(f: Filters, extra: Record<string, string | number> = {}) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...f, ...extra })) if (v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
}

type RegLike = { name: string; email: string; phone: string | null; answers: Prisma.JsonValue };

/** Value of one form field for one registration. System fields come from the indexed columns. */
export function answerFor(field: Pick<FormField, "id" | "systemKey">, reg: RegLike): unknown {
  if (field.systemKey === "name") return reg.name;
  if (field.systemKey === "email") return reg.email;
  if (field.systemKey === "phone") return reg.phone ?? "";
  const a = reg.answers && typeof reg.answers === "object" && !Array.isArray(reg.answers)
    ? (reg.answers as Record<string, unknown>) : {};
  return a[field.id] ?? "";
}

export function display(v: unknown) {
  const s = Array.isArray(v) ? v.join(", ") : v == null ? "" : String(v);
  return s.trim() === "" ? "—" : s;
}

export const formatDateTime = (d: Date) =>
  d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });