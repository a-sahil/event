import Link from "next/link";
import { notFound } from "next/navigation";
import { getOwnedEvent } from "@/lib/auth";
import { normalizePageConfig, toPageEvent } from "@/lib/page-config";
import { EventPageView, RegistrationPlaceholder } from "@/components/eventPage/eventPageView";

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await getOwnedEvent(id);
  if (!e) notFound();

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900">
        <span>Preview of the saved page. Visitors can only see it after you publish.</span>
        <span className="flex gap-4">
          <Link href={`/dashboard/events/${e.id}/landing`} className="underline">Edit page</Link>
          <Link href={`/dashboard/events/${e.id}`} className="underline">Back to event</Link>
        </span>
      </div>
      <div className="overflow-hidden rounded-xl border">
        <EventPageView event={toPageEvent(e)} config={normalizePageConfig(e.pageConfig, e)} registration={<RegistrationPlaceholder />} />
      </div>
    </div>
  );
}