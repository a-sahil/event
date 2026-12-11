import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { loadRegState } from "@/lib/capacity";
import { loadFormFields, toFieldDef } from "@/lib/form-fields";
import { normalizePageConfig, toPageEvent } from "@/lib/page-config";
import { EventPageView } from "@/components/eventPage/eventPageView";
import { RegistrationForm } from "@/components/eventPage/registrationForm";

export const dynamic = "force-dynamic"; // seat counts must always be fresh

const getPublicEvent = cache(async (slug: string) => {
  const e = await prisma.event.findUnique({
    where: { slug },
    include: {
      org: {
        select: {
          isActive: true,
        },
      },
    },
  });

  if (
    !e ||
    e.isTakenDown ||
    !e.org.isActive ||
    (e.status !== "PUBLISHED" && e.status !== "CANCELLED")
  ) {
    return null;
  }

  return e;
});

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const e = await getPublicEvent((await params).slug);

  if (!e) return { title: "Event not found" };

  const description = e.description.slice(0, 160);

  return {
    title: e.name,
    description,
    openGraph: {
      title: e.name,
      description,
      images: e.bannerUrl ? [e.bannerUrl] : [],
    },
  };
}

export default async function PublicEventPage({ params }: Props) {
  const e = await getPublicEvent((await params).slug);

  if (!e) notFound();

  const [state, rows] = await Promise.all([
    loadRegState(e.id),
    loadFormFields(e.id),
  ]);

  const formReady =
    rows.some((r) => r.systemKey === "name") &&
    rows.some((r) => r.systemKey === "email");

  return (
    <EventPageView
      event={toPageEvent(e)}
      config={normalizePageConfig(e.pageConfig, e)}
      registration={
        <RegistrationForm
          slug={e.slug}
          open={state.open && formReady}
          reason={formReady ? state.reason : "Registrations are not open"}
          totalRemaining={state.remaining}
          categories={state.categories.map((c) => ({
            id: c.id,
            name: c.name,
            description: c.description,
            remaining: c.remaining,
          }))}
          fields={rows.map(toFieldDef)}
        />
      }
    />
  );
}