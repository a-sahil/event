import Link from "next/link";
import { notFound } from "next/navigation";
import { getOwnedEvent } from "@/lib/auth";
import { normalizePageConfig, toPageEvent } from "@/lib/page-config";
import { PageBuilder } from "@/components/eventPage/pageBuilder";

export default async function LandingBuilderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await getOwnedEvent(id);
  if (!e) notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link href={`/dashboard/events/${e.id}`} className="text-sm text-muted-foreground underline">← Back to event</Link>
        <h1 className="text-2xl font-semibold">Landing page</h1>
        <p className="text-sm text-muted-foreground">Design the page visitors will see. No code needed.</p>
      </div>
      <PageBuilder eventId={e.id} event={toPageEvent(e)} initial={normalizePageConfig(e.pageConfig, e)} />
    </div>
  );
}