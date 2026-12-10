import Link from "next/link";
import { notFound } from "next/navigation";
import { getOwnedEvent } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loadFormFields, toDraft } from "@/lib/form-fields";
import { FormBuilder } from "@/components/events/formBuilder";

export default async function FormPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getOwnedEvent(id);
  if (!event) notFound();
  const [fields, regs] = await Promise.all([
    loadFormFields(event.id),
    prisma.registration.count({ where: { eventId: event.id } }),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link href={`/dashboard/events/${event.id}`} className="text-sm text-muted-foreground underline">← Back to event</Link>
        <h1 className="text-2xl font-semibold">Registration form</h1>
        <p className="text-sm text-muted-foreground">Choose what to collect from participants.</p>
      </div>
      <FormBuilder eventId={event.id} initial={fields.map(toDraft)} hasRegistrations={regs > 0} />
    </div>
  );
}