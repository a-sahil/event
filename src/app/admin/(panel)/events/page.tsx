import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ADMIN_PAGE_SIZE, parseAdminParams } from "@/lib/admin";
import { formatDate } from "@/components/eventList";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EventTakedown } from "@/components/admin/adminActions";
import { Pager } from "@/components/admin/pager";

const selectCls = "h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm";

export default async function AdminEvents({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { q, f, page: wanted } = parseAdminParams(await searchParams, ["live", "removed"]);

  const where: Prisma.EventWhereInput = {};
  if (q)
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
      { org: { name: { contains: q, mode: "insensitive" } } },
    ];
  if (f === "live") { where.status = "PUBLISHED"; where.isTakenDown = false; }
  if (f === "removed") where.isTakenDown = true;

  const total = await prisma.event.count({ where });
  const pages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const page = Math.min(wanted, pages);
  const events = await prisma.event.findMany({
    where, orderBy: { createdAt: "desc" }, skip: (page - 1) * ADMIN_PAGE_SIZE, take: ADMIN_PAGE_SIZE,
    include: { org: { select: { name: true, isActive: true } }, _count: { select: { registrations: true } } },
  });

  return (
    <>
      <h1 className="text-2xl font-semibold">Events</h1>

      <form method="get" className="grid gap-3 rounded-xl border bg-background p-5 sm:grid-cols-[2fr_1fr_auto]">
        <div className="space-y-1">
          <Label htmlFor="q">Search</Label>
          <Input id="q" name="q" defaultValue={q} placeholder="Event name, link or organization" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="f">Show</Label>
          <select id="f" name="f" defaultValue={f} className={selectCls}>
            <option value="">All events</option>
            <option value="live">Live (published)</option>
            <option value="removed">Taken down</option>
          </select>
        </div>
        <div className="flex items-end"><Button type="submit">Apply</Button></div>
      </form>

      <section className="rounded-xl border bg-background p-5">
        <p className="mb-3 text-sm text-muted-foreground">{total} event{total === 1 ? "" : "s"}</p>
        {events.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {q || f ? "No events match these filters." : "No events have been created yet."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">Event</th>
                  <th className="py-2 pr-4 font-medium">Organization</th>
                  <th className="py-2 pr-4 font-medium">Date</th>
                  <th className="py-2 pr-4 font-medium">Registrations</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {events.map((e) => {
                  const visible = e.status === "PUBLISHED" && !e.isTakenDown && e.org.isActive;
                  return (
                    <tr key={e.id}>
                      <td className="py-2 pr-4">
                        <p className="font-medium">{e.name}</p>
                        {visible
                          ? <Link href={`/event/${e.slug}`} target="_blank" className="text-muted-foreground underline">/event/{e.slug}</Link>
                          : <p className="text-muted-foreground">/event/{e.slug}</p>}
                      </td>
                      <td className="py-2 pr-4">
                        {e.org.name}
                        {!e.org.isActive && <span className="ml-1 text-xs text-red-600">(deactivated)</span>}
                      </td>
                      <td className="whitespace-nowrap py-2 pr-4">{formatDate(e.date)}</td>
                      <td className="py-2 pr-4">{e._count.registrations}</td>
                      <td className="py-2 pr-4">
                        <span className={`rounded-full px-2 py-0.5 text-xs ${e.isTakenDown ? "bg-red-400/15 text-red-200" : "bg-white/10 text-white/70"}`}>
                          {e.isTakenDown ? "taken down" : e.status.toLowerCase()}
                        </span>
                      </td>
                      <td className="py-2"><EventTakedown id={e.id} name={e.name} takenDown={e.isTakenDown} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pager base="/admin/events" params={{ q, f }} page={page} pages={pages} />
      </section>
    </>
  );
}