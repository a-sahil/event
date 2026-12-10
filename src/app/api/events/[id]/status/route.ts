import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handle, HttpError } from "@/lib/http";
import { requireOwnedEvent } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({ action: z.enum(["publish", "unpublish", "close", "reopen", "cancel"]) });

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  const { event } = await requireOwnedEvent(id);
  const { action } = schema.parse(await req.json());

  if (event.status === "CANCELLED") throw new HttpError(409, "This event has been cancelled");

  switch (action) {
    case "publish": {
      if (event.isTakenDown)
        throw new HttpError(403, "This event was removed by the platform admin");

      if (event.status === "PUBLISHED")
        throw new HttpError(409, "Already published");

      const categories = await prisma.ticketCategory.count({
        where: { eventId: event.id },
      });

      if (categories === 0)
        throw new HttpError(400, "Add at least one ticket category before publishing");

      // Ensure mandatory registration fields exist before publishing
      const sys = await prisma.formField.count({
        where: {
          eventId: event.id,
          systemKey: { in: ["name", "email"] },
        },
      });

      if (sys < 2)
        throw new HttpError(400, "Open the registration form and save it before publishing");

      await prisma.event.update({
        where: { id: event.id },
        data: { status: "PUBLISHED" },
      });

      break;
    }
    case "unpublish":
      if (event.status !== "PUBLISHED") throw new HttpError(409, "Event is not published");
      await prisma.event.update({ where: { id: event.id }, data: { status: "UNPUBLISHED" } });
      break;
    case "close":
      await prisma.event.update({ where: { id: event.id }, data: { registrationClosed: true } });
      break;
    case "reopen":
      await prisma.event.update({ where: { id: event.id }, data: { registrationClosed: false } });
      break;
    case "cancel":
      await prisma.event.update({ where: { id: event.id }, data: { status: "CANCELLED" } });
      break;
  }
  return NextResponse.json({ ok: true });
});