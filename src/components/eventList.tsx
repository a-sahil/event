import Link from "next/link";

type EventRow = {
  id: string;
  name: string;
  date: Date;
  status: string;
  _count: { registrations: number };
};

const statusStyle: Record<string, string> = {
  DRAFT: "bg-white/10 text-white/70",
  PUBLISHED: "bg-[#3ddc84]/15 text-[#8cf0b6]",
  UNPUBLISHED: "bg-amber-400/15 text-amber-200",
  CANCELLED: "bg-red-400/15 text-red-200",
};

export function formatDate(d: Date) {
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function EventList({
  title,
  events,
  empty,
}: {
  title: string;
  events: EventRow[];
  empty: string;
}) {
  return (
    <section className="glass rounded-3xl p-5">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {events.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="divide-y">
          {events.map((e) => (
            <li key={e.id}>
              <Link
                href={`/dashboard/events/${e.id}`}
                className="flex items-center justify-between gap-3 py-3 hover:bg-muted/50"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{e.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(e.date)} · {e._count.registrations} registered
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${statusStyle[e.status]}`}>
                  {e.status.toLowerCase()}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}