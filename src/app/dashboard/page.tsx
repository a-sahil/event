import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentOrg } from "@/lib/auth";
import { getDashboardData } from "@/lib/dashboard";
import { Button } from "@/components/ui/button";
import { EventList, formatDate } from "@/components/eventList";

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border bg-background p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-semibold">{value}</p>
    </div>
  );
}

export default async function DashboardPage() {
  const org = await getCurrentOrg();
  if (!org) redirect("/api/auth/clear");
  const d = await getDashboardData(org.id);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Welcome, {org.name}</h1>
          <p className="text-sm text-muted-foreground">Here is what is happening with your events.</p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/events/new" />}>
          + Create event
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label="Total events" value={d.totalEvents} />
        <Stat label="Active events" value={d.activeEvents} />
        <Stat label="Total registrations" value={d.totalRegistrations} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <EventList title="Upcoming events" events={d.upcoming} empty="No upcoming events. Create one to get started." />
        <EventList title="Past events" events={d.past} empty="No past events yet." />
      </div>

      <section className="rounded-xl border bg-background p-5">
        <h2 className="mb-3 text-lg font-semibold">Recent registrations</h2>
        {d.recent.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No registrations yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">Name</th>
                  <th className="py-2 pr-4 font-medium">Event</th>
                  <th className="py-2 pr-4 font-medium">Ticket</th>
                  <th className="py-2 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {d.recent.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2 pr-4">
                      <p className="font-medium">{r.name}</p>
                      <p className="text-muted-foreground">{r.email}</p>
                    </td>
                    <td className="py-2 pr-4">{r.event.name}</td>
                    <td className="py-2 pr-4">{r.ticket.name}</td>
                    <td className="whitespace-nowrap py-2">{formatDate(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}