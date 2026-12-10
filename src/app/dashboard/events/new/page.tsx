import { EventForm } from "@/components/events/eventForm";

export default function NewEventPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Create event</h1>
      <EventForm />
    </div>
  );
}