import Link from "next/link";
import { notFound } from "next/navigation";
import { getOwnedEvent } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/components/eventList";
import { loadRegState } from "@/lib/capacity";
import { EventActions } from "@/components/events/eventActions";

export default async function EventOverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const owned = await getOwnedEvent(id);
  if (!owned) notFound();
  const s = await loadRegState(owned.id);
  const e = s.event;

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-xl border bg-background">
        {e.bannerUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={e.bannerUrl} alt="" className="h-48 w-full object-cover" />
        )}
        <div className="space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold">{e.name}</h1>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline"><Link href={`/dashboard/events/${e.id}/edit`}>Edit details</Link></Button>
              <Button asChild variant="outline"><Link href={`/dashboard/events/${e.id}/tickets`}>Tickets &amp; capacity</Link></Button>
              <Button asChild variant="outline"><Link href={`/dashboard/events/${e.id}/form`}>Registration form</Link></Button>
              <Button asChild variant="outline"><Link href={`/dashboard/events/${e.id}/landing`}>Landing page</Link></Button>
              <Button asChild variant="outline"><Link href={`/dashboard/events/${e.id}/preview`}>Preview</Link></Button>
              <Button asChild variant="outline"><Link href={`/dashboard/events/${e.id}/participants`}>Participants ({s.totalSold})</Link></Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            {formatDate(e.date)} · {e.startTime}-{e.endTime} · {e.mode.toLowerCase()} · {e.status.toLowerCase()}
          </p>
          <p className="text-sm">
            Public link:{" "}
            <Link
              href={`/event/${e.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              <code>/event/{e.slug}</code>
            </Link>{" "}
            {e.status === "PUBLISHED" ? "(live)" : "(live after publishing)"}
          </p>
          <p className="text-sm">
            Registrations:{" "}
            <span className={s.open ? "font-medium text-green-700" : "font-medium text-amber-700"}>
              {s.open ? "Open" : s.reason}
            </span>
          </p>
          <EventActions eventId={e.id} status={e.status} registrationClosed={e.registrationClosed} isTakenDown={e.isTakenDown} />
        </div>
      </div>

      <section className="rounded-xl border bg-background p-5">
        <h2 className="mb-3 text-lg font-semibold">Seats</h2>
        {s.categories.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No ticket categories yet. <Link href={`/dashboard/events/${e.id}/tickets`} className="underline">Add some</Link> to publish.
          </p>
        ) : (
          <>
            <p className="mb-3 text-sm text-muted-foreground">
              {s.totalSold} registered
              {e.maxRegistrations !== null && ` of ${e.maxRegistrations} max`} · {s.remaining} seats remaining
            </p>
            <ul className="divide-y text-sm">
              {s.categories.map((c) => (
                <li key={c.id} className="flex justify-between py-2">
                  <span className="font-medium">{c.name}</span>
                  <span>{c.sold} / {c.quantity} · {c.remaining} left</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <p className="whitespace-pre-line rounded-xl border bg-background p-5 text-sm">{e.description}</p>
    </div>
  );
}