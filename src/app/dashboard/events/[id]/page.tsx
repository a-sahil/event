import Link from "next/link";
import { notFound } from "next/navigation";
import { getOwnedEvent } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/components/eventList";

export default async function EventOverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await getOwnedEvent(id);
  if (!e) notFound();

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-xl border bg-background">
        {e.bannerUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={e.bannerUrl} alt="" className="h-48 w-full object-cover" />
        )}
        <div className="space-y-2 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold">{e.name}</h1>
            <Button variant="outline" nativeButton={false} render={<Link href={`/dashboard/events/${e.id}/edit`} />}>
              Edit details
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            {formatDate(e.date)} · {e.startTime}-{e.endTime} · {e.mode.toLowerCase()} · {e.status.toLowerCase()}
          </p>
          <p className="text-sm">Public link: <code>/event/{e.slug}</code> (live after publishing)</p>
          <p className="whitespace-pre-line pt-2 text-sm">{e.description}</p>
        </div>
      </div>
    </div>
  );
}