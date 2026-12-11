import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getPlatformStats } from "@/lib/admin";
import { formatDateTime } from "@/lib/participants";

function Stat({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="rounded-xl border bg-background p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-semibold">{value}</p>
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}

export default async function AdminOverview() {
  const [s, newestOrgs, newestEvents] = await Promise.all([
    getPlatformStats(),
    prisma.organization.findMany({ where: { role: "ORG" }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.event.findMany({ orderBy: { createdAt: "desc" }, take: 5, include: { org: { select: { name: true } } } }),
  ]);

  return (
    <>
      <h1 className="text-2xl font-semibold">Platform overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Organizations" value={s.orgs} note={`${s.activeOrgs} active`} />
        <Stat label="Events" value={s.events} note={`${s.liveEvents} live, ${s.takenDown} taken down`} />
        <Stat label="Total registrations" value={s.registrations} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border bg-background p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Newest organizations</h2>
            <Link href="/admin/organizations" className="text-sm underline">View all</Link>
          </div>
          {newestOrgs.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">No organizations yet.</p> : (
            <ul className="divide-y text-sm">
              {newestOrgs.map((o) => (
                <li key={o.id} className="flex justify-between gap-3 py-2">
                  <span className="truncate font-medium">{o.name}</span>
                  <span className="shrink-0 text-muted-foreground">{formatDateTime(o.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border bg-background p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Newest events</h2>
            <Link href="/admin/events" className="text-sm underline">View all</Link>
          </div>
          {newestEvents.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">No events yet.</p> : (
            <ul className="divide-y text-sm">
              {newestEvents.map((e) => (
                <li key={e.id} className="flex justify-between gap-3 py-2">
                  <span className="truncate"><span className="font-medium">{e.name}</span> <span className="text-muted-foreground">by {e.org.name}</span></span>
                  <span className="shrink-0 text-muted-foreground">{e.isTakenDown ? "removed" : e.status.toLowerCase()}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}