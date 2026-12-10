import { z } from "zod";
import type { Event as DbEvent } from "@prisma/client";
import { cloudUrl } from "./validators";

export const TEMPLATES = ["classic", "modern"] as const;
export const FONT_KEYS = ["inter", "playfair", "poppins"] as const;
export const SECTION_TYPES = ["about", "schedule", "speakers", "sponsors", "venue", "faqs", "contact"] as const;
export type SectionType = (typeof SECTION_TYPES)[number];

export const SECTION_LABELS: Record<SectionType, string> = {
  about: "About the Event", schedule: "Event Schedule", speakers: "Speakers & Guests",
  sponsors: "Sponsors", venue: "Venue Details", faqs: "FAQs", contact: "Contact Information",
};
export const TEMPLATE_INFO: Record<(typeof TEMPLATES)[number], { name: string; blurb: string }> = {
  classic: { name: "Classic", blurb: "Banner image on top, centered text, narrow reading width." },
  modern: { name: "Modern", blurb: "Full-width hero with overlaid text and a wider layout." },
};

// ---------- schema ----------
const text = (max: number) => z.string().trim().max(max);
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color like #4f46e5");
const httpsUrl = z.string().trim().url("Enter a valid link").refine((u) => u.startsWith("https://"), "Use an https link");
const orEmpty = <T extends z.ZodTypeAny>(s: T) => z.union([s, z.literal("")]).default("");
const title = text(80).min(1, "Enter a section heading");

const sectionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("about"), title,
    data: z.object({
      body: text(5000),
      highlights: z.array(text(150)).max(10, "Maximum 10 highlights").transform((a) => a.filter(Boolean)),
    }),
  }),
  z.object({
    type: z.literal("schedule"), title,
    data: z.object({
      items: z.array(z.object({
        time: text(30), title: text(120).min(1, "Schedule item needs a title"), description: text(500),
      })).max(30),
    }),
  }),
  z.object({
    type: z.literal("speakers"), title,
    data: z.object({
      items: z.array(z.object({
        name: text(80).min(1, "Speaker needs a name"), role: text(120), bio: text(500), photoUrl: orEmpty(cloudUrl),
      })).max(20),
    }),
  }),
  z.object({
    type: z.literal("sponsors"), title,
    data: z.object({
      items: z.array(z.object({
        name: text(80).min(1, "Sponsor needs a name"), logoUrl: orEmpty(cloudUrl), website: orEmpty(httpsUrl),
      })).max(20),
    }),
  }),
  z.object({
    type: z.literal("venue"), title,
    data: z.object({ note: text(1000).default(""), mapLink: orEmpty(httpsUrl) }),
  }),
  z.object({
    type: z.literal("faqs"), title,
    data: z.object({
      items: z.array(z.object({
        question: text(200).min(1, "Question is required"), answer: text(1000).min(1, "Answer is required"),
      })).max(20),
    }),
  }),
  z.object({
    type: z.literal("contact"), title,
    data: z.object({ note: text(500).default("") }),
  }),
]);

export const pageConfigSchema = z.object({
  template: z.enum(TEMPLATES),
  theme: z.object({ primary: hex, background: hex, text: hex, font: z.enum(FONT_KEYS) }),
  hero: z.object({
    heading: text(120).min(1, "Enter a heading"),
    subheading: text(250).default(""),
    imageUrl: orEmpty(cloudUrl),
  }),
  sections: z.array(sectionSchema).max(7)
    .refine((s) => new Set(s.map((x) => x.type)).size === s.length, "Each section can be added only once"),
});

export type PageConfig = z.infer<typeof pageConfigSchema>;
export type Section = PageConfig["sections"][number];

// ---------- defaults ----------
export function newSection(type: SectionType): Section {
  const title = SECTION_LABELS[type];
  switch (type) {
    case "about": return { type, title, data: { body: "", highlights: [] } };
    case "schedule": return { type, title, data: { items: [] } };
    case "speakers": return { type, title, data: { items: [] } };
    case "sponsors": return { type, title, data: { items: [] } };
    case "venue": return { type, title, data: { note: "", mapLink: "" } };
    case "faqs": return { type, title, data: { items: [] } };
    case "contact": return { type, title, data: { note: "" } };
  }
}

export function defaultPageConfig(e: { name: string; description: string }): PageConfig {
  const about = newSection("about");
  if (about.type === "about") about.data.body = e.description;
  return {
    template: "classic",
    theme: { primary: "#4f46e5", background: "#ffffff", text: "#111827", font: "inter" },
    hero: { heading: e.name, subheading: "", imageUrl: "" },
    sections: [about, newSection("venue"), newSection("contact")],
  };
}

/** Always returns a valid config. Handles old shapes (enabled flags) and empty configs. */
export function normalizePageConfig(raw: unknown, fallback: { name: string; description: string }): PageConfig {
  const r = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const sections = Array.isArray(r.sections)
    ? r.sections.filter((s) => !(s && typeof s === "object" && (s as { enabled?: unknown }).enabled === false))
    : r.sections;
  const parsed = pageConfigSchema.safeParse({ ...r, sections });
  return parsed.success ? parsed.data : defaultPageConfig(fallback);
}

// ---------- what the page is allowed to know about an event ----------
export type PageEvent = {
  name: string; description: string; category: string; date: string; startTime: string; endTime: string;
  mode: "ONLINE" | "OFFLINE"; venue: string | null; organizerName: string; contactEmail: string;
  contactPhone: string | null; bannerUrl: string | null; logoUrl: string | null; images: string[]; videoUrl: string | null;
};

/** Explicit whitelist: orgId, status, limits etc. never reach the browser through the page. */
export function toPageEvent(e: DbEvent): PageEvent {
  return {
    name: e.name, description: e.description, category: e.category, date: e.date.toISOString().slice(0, 10),
    startTime: e.startTime, endTime: e.endTime, mode: e.mode, venue: e.venue, organizerName: e.organizerName,
    contactEmail: e.contactEmail, contactPhone: e.contactPhone, bannerUrl: e.bannerUrl, logoUrl: e.logoUrl,
    images: e.images, videoUrl: e.videoUrl,
  };
}

// ---------- helpers ----------
export const formatEventDate = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });

/** Black or white text, whichever is readable on the given background color. */
export function readableOn(hexColor: string) {
  const n = parseInt(hexColor.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#111827" : "#ffffff";
}