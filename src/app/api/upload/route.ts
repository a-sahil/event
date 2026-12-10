import { NextResponse } from "next/server";
import { handle, HttpError } from "@/lib/http";
import { requireOrg } from "@/lib/auth";
import { uploadImage } from "@/lib/cloudinary";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 4 * 1024 * 1024;

export const POST = handle(async (req: Request) => {
  const form = await req.formData();
  const file = form.get("file");
  const purpose = form.get("purpose");

  if (!(file instanceof File)) throw new HttpError(400, "No file received");
  if (purpose !== "org-logo" && purpose !== "event") throw new HttpError(400, "Invalid purpose");
  if (!ALLOWED.includes(file.type)) throw new HttpError(400, "Only JPG, PNG or WebP images are allowed");
  if (file.size > MAX_BYTES) throw new HttpError(400, "Image must be under 4 MB");

  // Only the signup logo may be uploaded without an account (the org doesn't exist yet)
  if (purpose === "event") await requireOrg();

  const url = await uploadImage(Buffer.from(await file.arrayBuffer()), purpose);
  return NextResponse.json({ url });
});