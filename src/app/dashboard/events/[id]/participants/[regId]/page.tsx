import Link from "next/link";
import { notFound } from "next/navigation";
import { getOwnedEvent } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loadFormFields } from "@/lib/form-fields";
import { answerFor, display, formatDateTime } from "@/lib/participants";

export default async function ParticipantPage({ params }: { params: Promise<{ id: string; regId: string }> }) {
  const { id, regId } = await params;
  const event = await getOwnedEvent(id);
  if (!event) notFound();

  // Scoped by BOTH ids: a registration from another event can't be opened through this URL
  const reg = await prisma.registration.findFirst({
    where: { id: regId, eventId: event.id },
    include: { ticket: { select: { name: true } } },
  });
  if (!reg) notFound();
  const fields = await loadFormFields(event.id);

  const row = (k: string, v: string, mono = false) => (
    <div key={k} className="grid gap-1 py-3 sm:grid-cols-[14rem_1fr]">
      <dt className="text-sm text-muted-foreground">{k}</dt>
      <dd className={`whitespace-pre-line break-words text-sm font-medium ${mono ? "font-mono" : ""}`}>{v}</dd>
    </div>
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link href={`/dashboard/events/${event.id}/participants`} className="text-sm text-muted-foreground underline">← All participants</Link>
        <h1 className="text-2xl font-semibold">{reg.name}</h1>
        <p className="text-sm text-muted-foreground">{event.name}</p>
      </div>
      <dl className="divide-y rounded-xl border bg-background px-5">
        {row("Registration ID", reg.code, true)}
        {row("Registered (UTC)", formatDateTime(reg.createdAt))}
        {row("Ticket", reg.ticket.name)}
        {fields.map((f) => row(f.label, display(answerFor(f, reg))))}
      </dl>
    </div>
  );
}