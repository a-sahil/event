import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { handle, HttpError } from "@/lib/http";
import { loadRegState } from "@/lib/capacity";
import { loadFormFields, toFieldDef } from "@/lib/form-fields";
import { buildAnswersSchema } from "@/lib/form-schema";
import { generateCode } from "@/lib/registration";
import { sendConfirmationEmail } from "@/lib/email";

type Ctx = { params: Promise<{ slug: string }> };
const bodySchema = z.object({ ticketCategoryId: z.string().min(1), answers: z.record(z.string(), z.unknown()) });

export const POST = handle(async (req: Request, { params }: Ctx) => {
  const { slug } = await params;
  const body = bodySchema.parse(await req.json());

  const event = await prisma.event.findUnique({
    where: { slug },
    include: { org: { select: { isActive: true } } },
  });
  if (!event || event.isTakenDown || !event.org.isActive) throw new HttpError(404, "Event not found");

  const rows = await loadFormFields(event.id);
  const nameF = rows.find((r) => r.systemKey === "name");
  const emailF = rows.find((r) => r.systemKey === "email");
  const phoneF = rows.find((r) => r.systemKey === "phone");
  if (!nameF || !emailF) throw new HttpError(409, "Registration is not available for this event yet");

  // Same schema builder the browser used, so client and server can't disagree
  const parsed = buildAnswersSchema(rows.map(toFieldDef)).safeParse(body.answers);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) {
      const k = String(i.path[0]);
      if (!fieldErrors[k]) fieldErrors[k] = i.message;
    }
    return NextResponse.json({ error: "Please fix the highlighted fields", fieldErrors }, { status: 400 });
  }
  const answers = parsed.data as Record<string, unknown>;
  const name = String(answers[nameF.id]);
  const email = String(answers[emailF.id]).toLowerCase();
  const phone = phoneF ? String(answers[phoneF.id] ?? "") || null : null;

  const { registration, ticketName } = await prisma.$transaction(async (tx) => {
    // Lock this event's row: concurrent registrations for the same event now run one at a time,
    // so the seat count we read below can't change before we insert.
    await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${event.id} FOR UPDATE`;

    const state = await loadRegState(event.id, tx);
    if (!state.open) throw new HttpError(409, state.reason ?? "Registrations are closed");

    const cat = state.categories.find((c) => c.id === body.ticketCategoryId); // must belong to THIS event
    if (!cat) throw new HttpError(400, "Choose a valid ticket category");
    if (cat.remaining <= 0) throw new HttpError(409, `"${cat.name}" is sold out`);

    if (await tx.registration.findFirst({ where: { eventId: event.id, email }, select: { id: true } }))
      throw new HttpError(409, "This email is already registered for this event");

    let code = generateCode();
    while (await tx.registration.findUnique({ where: { code }, select: { id: true } })) code = generateCode();

    const registration = await tx.registration.create({
      data: {
        code, eventId: event.id, ticketCategoryId: cat.id,
        name, email, phone, answers: answers as Prisma.InputJsonValue,
      },
    });
    return { registration, ticketName: cat.name };
  });

  try {
    await sendConfirmationEmail({ to: email, name, code: registration.code, ticketName, event });
  } catch (e) {
    console.error("Confirmation email failed", e); // the registration itself already succeeded
  }

  return NextResponse.json({ code: registration.code }, { status: 201 });
});