import { notFound } from "next/navigation";
import Link from "next/link";
import { getOwnedEvent } from "@/lib/auth";
import { loadRegState } from "@/lib/capacity";
import { TicketsForm } from "@/components/events/ticketForm";

export default async function TicketsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const owned = await getOwnedEvent(id);
  if (!owned) notFound();
  const s = await loadRegState(owned.id);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href={`/dashboard/events/${owned.id}`} className="text-sm text-muted-foreground underline">← Back to event</Link>
        <h1 className="text-2xl font-semibold">Tickets &amp; capacity</h1>
      </div>
      <TicketsForm
        eventId={owned.id}
        initial={{
          maxRegistrations: s.event.maxRegistrations,
          regStartsAt: s.event.regStartsAt?.toISOString() ?? null,
          regEndsAt: s.event.regEndsAt?.toISOString() ?? null,
          categories: s.categories.map((c) => ({ id: c.id, name: c.name, description: c.description, quantity: c.quantity, sold: c.sold })),
        }}
      />
    </div>
  );
}