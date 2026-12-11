import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { maskEmail } from "@/lib/registration";
import { formatEventDate, normalizePageConfig } from "@/lib/page-config";
import QRCode from "qrcode";

export const metadata: Metadata = { title: "Registration confirmed", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function RegisteredPage({ params }: { params: Promise<{ slug: string; code: string }> }) {
  const { slug, code } = await params;
  const reg = await prisma.registration.findUnique({ where: { code }, include: { event: true, ticket: true } });
  if (!reg || reg.event.slug !== slug) notFound();

  const e = reg.event;
  const accent = normalizePageConfig(e.pageConfig, e).theme.primary;
  const qr = await QRCode.toDataURL(reg.code, { margin: 1, width: 240 });
  const cancelled = e.status === "CANCELLED";
  const row = (k: string, v: string) => (
    <div className="flex justify-between gap-4 py-2"><dt className="text-gray-600">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
  );

  return (
    <main className="min-h-screen bg-gray-50 p-4">
      <div className="mx-auto mt-10 max-w-md space-y-5 rounded-xl border bg-white p-6 text-gray-900 shadow-sm">
        <div className="text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full text-2xl text-white" style={{ backgroundColor: accent }}>✓</div>
          <h1 className="mt-3 text-2xl font-semibold">You&apos;re registered!</h1>
          <p className="text-sm text-gray-600">A confirmation was sent to {maskEmail(reg.email)}</p>
        </div>

        <div className="rounded-lg bg-gray-50 p-4 text-center">
          <p className="text-xs uppercase tracking-wide text-gray-500">Registration ID</p>
          <p className="text-2xl font-bold tracking-wider">{reg.code}</p>
          {!cancelled && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qr} alt={`QR code for ${reg.code}`} className="mx-auto mt-3 h-40 w-40" />
          )}
          <p className="mt-2 text-xs text-gray-500">Show this at the event, or download your ticket.</p>
        </div>

        {!cancelled && (
          <a
            href={`/api/public/registrations/${reg.code}/ticket`}
            className="block rounded-md py-2.5 text-center text-sm font-semibold text-white"
            style={{ backgroundColor: accent }}
          >
            Download ticket (PDF)
          </a>
        )}

        <dl className="divide-y text-sm">
          {row("Event", e.name)}
          {row("Name", reg.name)}
          {row("Ticket", reg.ticket.name)}
          {row("Date", formatEventDate(e.date.toISOString().slice(0, 10)))}
          {row("Time", `${e.startTime} – ${e.endTime}`)}
          {e.mode === "ONLINE" ? row("Join link", e.venue ?? "") : row("Venue", e.venue ?? "")}
        </dl>

        <Link href={`/event/${slug}`} className="block text-center text-sm underline">Back to event page</Link>
      </div>
    </main>
  );
}