import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ADMIN_PAGE_SIZE, parseAdminParams } from "@/lib/admin";
import { formatDateTime } from "@/lib/participants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OrgToggle } from "@/components/admin/adminActions";
import { Pager } from "@/components/admin/pager";

const selectCls = "h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm";

export default async function AdminOrganizations({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { q, f, page: wanted } = parseAdminParams(await searchParams, ["active", "inactive"]);

  const where: Prisma.OrganizationWhereInput = { role: "ORG" }; // admin accounts are never listed
  if (q) where.OR = [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }];
  if (f) where.isActive = f === "active";

  const total = await prisma.organization.count({ where });
  const pages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const page = Math.min(wanted, pages);
  const orgs = await prisma.organization.findMany({
    where, orderBy: { createdAt: "desc" }, skip: (page - 1) * ADMIN_PAGE_SIZE, take: ADMIN_PAGE_SIZE,
  });

  // events and registrations per organization on this page, in one query
  const evs = await prisma.event.findMany({
    where: { orgId: { in: orgs.map((o) => o.id) } },
    select: { orgId: true, _count: { select: { registrations: true } } },
  });
  const stats = new Map<string, { events: number; regs: number }>();
  for (const e of evs) {
    const s = stats.get(e.orgId) ?? { events: 0, regs: 0 };
    s.events += 1; s.regs += e._count.registrations;
    stats.set(e.orgId, s);
  }

  return (
    <>
      <h1 className="text-2xl font-semibold">Organizations</h1>

      <form method="get" className="grid gap-3 rounded-xl border bg-background p-5 sm:grid-cols-[2fr_1fr_auto]">
        <div className="space-y-1">
          <Label htmlFor="q">Search</Label>
          <Input id="q" name="q" defaultValue={q} placeholder="Name or email" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="f">Status</Label>
          <select id="f" name="f" defaultValue={f} className={selectCls}>
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="inactive">Deactivated</option>
          </select>
        </div>
        <div className="flex items-end"><Button type="submit">Apply</Button></div>
      </form>

      <section className="rounded-xl border bg-background p-5">
        <p className="mb-3 text-sm text-muted-foreground">{total} organization{total === 1 ? "" : "s"}</p>
        {orgs.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {q || f ? "No organizations match these filters." : "No organizations have signed up yet."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">Organization</th>
                  <th className="py-2 pr-4 font-medium">Events</th>
                  <th className="py-2 pr-4 font-medium">Registrations</th>
                  <th className="py-2 pr-4 font-medium">Joined (UTC)</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 font-medium"><span className="sr-only">Action</span></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {orgs.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2 pr-4">
                      <p className="font-medium">{o.name}</p>
                      <p className="text-muted-foreground">{o.email} · {o.phone}</p>
                    </td>
                    <td className="py-2 pr-4">{stats.get(o.id)?.events ?? 0}</td>
                    <td className="py-2 pr-4">{stats.get(o.id)?.regs ?? 0}</td>
                    <td className="whitespace-nowrap py-2 pr-4">{formatDateTime(o.createdAt)}</td>
                    <td className="py-2 pr-4">
                      <span className={`rounded-full px-2 py-0.5 text-xs ${o.isActive ? "bg-[#3ddc84]/15 text-[#8cf0b6]" : "bg-red-400/15 text-red-200"}`}>
                        {o.isActive ? "active" : "deactivated"}
                      </span>
                    </td>
                    <td className="py-2"><OrgToggle id={o.id} name={o.name} active={o.isActive} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pager base="/admin/organizations" params={{ q, f }} page={page} pages={pages} />
      </section>
    </>
  );
}