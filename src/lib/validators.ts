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
  description: z.string().trim().max(500).optional(),
  logoUrl: z.string().url().optional(), // file upload arrives in Step 5
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});