import { z } from "zod";

export const phoneRegex = /^\+?[0-9\s-]{7,15}$/;

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Organization name is too short").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone: z.string().trim().regex(phoneRegex, "Enter a valid phone number"),
  password: z
    .string()
    .min(8, "At least 8 characters")
    .regex(/[A-Za-z]/, "Include a letter")
    .regex(/[0-9]/, "Include a number"),
  description: z
    .string()
    .trim()
    .max(500)
    .optional()
    .or(z.literal(""))
    .transform((value) => value || undefined),
  logoUrl: z.string().url().optional(), // file upload arrives in Step 5
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

// Only accept images that came from our own Cloudinary account
export const cloudUrl = z
  .string()
  .url()
  .refine((u) => u.startsWith("https://res.cloudinary.com/"), "Invalid image URL");
const blank = <T extends z.ZodTypeAny>(s: T) => s.optional().or(z.literal(""));
const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const eventBase = z.object({
  name: z.string().trim().min(3, "At least 3 characters").max(120),
  description: z.string().trim().min(10, "Add a short description").max(5000),
  category: z.string().trim().min(2, "Choose a category").max(50),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date"),
  startTime: z.string().regex(timeRegex, "Pick a start time"),
  endTime: z.string().regex(timeRegex, "Pick an end time"),
  mode: z.enum(["ONLINE", "OFFLINE"]),
  venue: blank(z.string().trim().max(300)),
  organizerName: z.string().trim().min(2, "Enter organizer name").max(100),
  contactEmail: z.string().trim().toLowerCase().email("Enter a valid email"),
  contactPhone: blank(z.string().trim().regex(phoneRegex, "Enter a valid phone number")),
  bannerUrl: blank(cloudUrl),
  logoUrl: blank(cloudUrl),
  images: z.array(cloudUrl).max(6, "Maximum 6 images").default([]),
  videoUrl: blank(z.string().url("Enter a valid link").refine((u) => u.startsWith("https://"), "Use an https link")),
});

export const eventSchema = eventBase
  .refine((d) => d.endTime > d.startTime, { path: ["endTime"], message: "End time must be after start time" })
  .refine((d) => d.mode === "ONLINE" ? !!d.venue : !!d.venue, {
    path: ["venue"],
    message: "Enter the venue or meeting link",
  });

export type EventInput = z.infer<typeof eventSchema>;


export const ticketsSchema = z
  .object({
    maxRegistrations: z.number({ message: "Enter a number" }).int().min(1, "At least 1").max(1_000_000).nullable(),
    regStartsAt: z.string().datetime().nullable(),
    regEndsAt: z.string().datetime().nullable(),
    categories: z
      .array(
        z.object({
          id: z.string().optional(),
          name: z.string().trim().min(2, "Name is too short").max(50),
          description: blank(z.string().trim().max(200)),
          quantity: z.number({ message: "Enter a number" }).int("Whole number only").min(1, "At least 1").max(1_000_000),
        })
      )
      .min(1, "Add at least one ticket category")
      .max(10, "Maximum 10 categories"),
  })
  .refine((d) => !d.regStartsAt || !d.regEndsAt || d.regEndsAt > d.regStartsAt, {
    path: ["regEndsAt"],
    message: "End must be after the start",
  })
  .refine(
    (d) => new Set(d.categories.map((c) => c.name.toLowerCase())).size === d.categories.length,
    { path: ["categories"], message: "Category names must be unique" }
  );

export type TicketsInput = z.infer<typeof ticketsSchema>;