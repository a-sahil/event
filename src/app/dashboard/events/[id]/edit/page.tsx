import { notFound } from "next/navigation";
import { getOwnedEvent } from "@/lib/auth";
import { EventForm } from "@/components/events/eventForm";

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await getOwnedEvent(id);
  if (!e) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Edit event</h1>
      <EventForm
        eventId={e.id}
        initial={{
          name: e.name, description: e.description, category: e.category,
          date: e.date.toISOString().slice(0, 10), startTime: e.startTime, endTime: e.endTime,
          mode: e.mode, venue: e.venue ?? "", organizerName: e.organizerName,
          contactEmail: e.contactEmail, contactPhone: e.contactPhone ?? "",
          bannerUrl: e.bannerUrl ?? "", logoUrl: e.logoUrl ?? "",
          images: e.images, videoUrl: e.videoUrl ?? "",
        }}
      />
    </div>
  );
}