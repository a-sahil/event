import Link from "next/link";
import { notFound } from "next/navigation";
import { getOwnedEvent } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loadRegState } from "@/lib/capacity";
import { buildWhere, formatDateTime, parseFilters, toQuery } from "@/lib/participants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const PAGE_SIZE = 20;
const selectCls = "h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm";

export default async function ParticipantsPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const event = await getOwnedEvent(id);
  if (!event) notFound();

  const sp = await searchParams;
  const f = parseFilters(sp);
  const where = buildWhere(event.id, f);
  const hasFilters = !!(f.q || f.ticket || f.from || f.to);

  const [state, matching] = await Promise.all([loadRegState(event.id), prisma.registration.count({ where })]);
  const pages = Math.max(1, Math.ceil(matching / PAGE_SIZE));
  const raw = Number(Array.isArray(sp.page) ? sp.page[0] : sp.page);
  const page = Math.min(Math.max(1, Math.floor(raw) || 1), pages);

  const rows = await prisma.registration.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: { ticket: { select: { name: true } } },
  });

  const base = `/dashboard/events/${event.id}/participants`;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href={`/dashboard/events/${event.id}`} className="text-sm text-muted-foreground underline">← Back to event</Link>
          <h1 className="text-2xl font-semibold">Participants</h1>
          <p className="text-sm text-muted-foreground">{event.name}</p>
        </div>
        <Button asChild variant="outline">
          <a href={`/api/events/${event.id}/participants/export${toQuery(f)}`}>
            Export CSV{hasFilters ? " (filtered)" : ""}
          </a>
        </Button>
      </div>

      {/* stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-background p-5">
          <p className="text-sm text-muted-foreground">Total registrations</p>
          <p className="mt-1 text-3xl font-semibold">{state.totalSold}</p>
        </div>
        <div className="rounded-xl border bg-background p-5">
          <p className="text-sm text-muted-foreground">Seats remaining</p>
          <p className="mt-1 text-3xl font-semibold">{state.remaining}</p>
          {event.maxRegistrations !== null && <p className="text-xs text-muted-foreground">of {event.maxRegistrations} max</p>}
        </div>
        <div className="rounded-xl border bg-background p-5">
          <p className="text-sm text-muted-foreground">Registrations</p>
          <p className={`mt-1 text-lg font-semibold ${state.open ? "text-green-700" : "text-amber-700"}`}>
            {state.open ? "Open" : state.reason}
          </p>
        </div>
      </div>

      <section className="rounded-xl border bg-background p-5">
        <h2 className="mb-3 text-lg font-semibold">By ticket category</h2>
        {state.categories.length === 0 ? (
          <p className="text-sm text-muted-foreground">No ticket categories yet.</p>
        ) : (
          <ul className="space-y-3">
            {state.categories.map((c) => (
              <li key={c.id} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{c.name}</span>
                  <span>{c.sold} / {c.quantity} · {c.remaining} left</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-primary" style={{ width: `${Math.min(100, (c.sold / c.quantity) * 100)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* filters */}
      <form method="get" className="grid gap-3 rounded-xl border bg-background p-5 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]">
        <div className="space-y-1">
          <Label htmlFor="q">Search</Label>
          <Input id="q" name="q" defaultValue={f.q} placeholder="Name, email, phone or ID" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="ticket">Ticket</Label>
          <select id="ticket" name="ticket" defaultValue={f.ticket} className={selectCls}>
            <option value="">All tickets</option>
            {state.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="from">From</Label>
          <Input id="from" name="from" type="date" defaultValue={f.from} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="to">To</Label>
          <Input id="to" name="to" type="date" defaultValue={f.to} />
        </div>
        <div className="flex items-end gap-2">
          <Button type="submit">Apply</Button>
          {hasFilters && <Button asChild variant="ghost"><Link href={base}>Clear</Link></Button>}
        </div>
      </form>

      {/* table */}
      <section className="rounded-xl border bg-background p-5">
        <p className="mb-3 text-sm text-muted-foreground">
          {hasFilters ? `${matching} match${matching === 1 ? "" : "es"}` : `${matching} participant${matching === 1 ? "" : "s"}`}
        </p>
        {rows.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {hasFilters ? "No participants match these filters." : "No registrations yet. Share your public link to get started."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">Participant</th>
                  <th className="py-2 pr-4 font-medium">Phone</th>
                  <th className="py-2 pr-4 font-medium">Ticket</th>
                  <th className="py-2 pr-4 font-medium">Registered (UTC)</th>
                  <th className="py-2 pr-4 font-medium">ID</th>
                  <th className="py-2 font-medium"><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2 pr-4">
                      <p className="font-medium">{r.name}</p>
                      <p className="text-muted-foreground">{r.email}</p>
                    </td>
                    <td className="whitespace-nowrap py-2 pr-4">{r.phone ?? "—"}</td>
                    <td className="py-2 pr-4">{r.ticket.name}</td>
                    <td className="whitespace-nowrap py-2 pr-4">{formatDateTime(r.createdAt)}</td>
                    <td className="whitespace-nowrap py-2 pr-4 font-mono text-xs">{r.code}</td>
                    <td className="py-2">
                      <Link href={`${base}/${r.id}`} className="underline">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <div className="mt-4 flex items-center justify-between text-sm">
            <Button asChild variant="outline" size="sm" className={page === 1 ? "pointer-events-none opacity-50" : ""}>
              <Link href={`${base}${toQuery(f, { page: page - 1 })}`} aria-disabled={page === 1}>← Previous</Link>
            </Button>
            <span>Page {page} of {pages}</span>
            <Button asChild variant="outline" size="sm" className={page === pages ? "pointer-events-none opacity-50" : ""}>
              <Link href={`${base}${toQuery(f, { page: page + 1 })}`} aria-disabled={page === pages}>Next →</Link>
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}