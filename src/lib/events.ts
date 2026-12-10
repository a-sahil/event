import slugify from "slugify";
import { prisma } from "./prisma";
import type { EventInput } from "./validators";

export async function uniqueSlug(name: string) {
  const base = slugify(name, { lower: true, strict: true }).slice(0, 60) || "event";
  let slug = base;
  while (await prisma.event.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  return slug; // the @unique constraint is the final safety net against races
}

export function toEventData(d: EventInput) {
  return {
    name: d.name,
    description: d.description,
    category: d.category,
    date: new Date(`${d.date}T00:00:00.000Z`),
    startTime: d.startTime,
    endTime: d.endTime,
    mode: d.mode,
    venue: d.venue || null,
    organizerName: d.organizerName,
    contactEmail: d.contactEmail,
    contactPhone: d.contactPhone || null,
    bannerUrl: d.bannerUrl || null,
    logoUrl: d.logoUrl || null,
    images: d.images,
    videoUrl: d.videoUrl || null,
  };
}