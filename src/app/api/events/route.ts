import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handle, HttpError } from "@/lib/http";
import { requireOrg } from "@/lib/auth";
import { eventSchema } from "@/lib/validators";
import { toEventData, uniqueSlug } from "@/lib/events";
import { defaultPageConfig } from "@/lib/page-config";
import { DEFAULT_FIELDS } from "@/lib/form-schema";

export const POST = handle(async (req: Request) => {
  const org = await requireOrg();
  const input = eventSchema.parse(await req.json());
  const data = toEventData(input);

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  if (data.date < today) {
    throw new HttpError(400, "Event date cannot be in the past");
  }

  const event = await prisma.event.create({
    data: {
      ...data,
      orgId: org.id, // always from the session, never from the request body
      slug: await uniqueSlug(input.name),
      pageConfig: defaultPageConfig(input),

      formFields: {
        create: DEFAULT_FIELDS.map((f, position) => ({
          label: f.label,
          type: f.type,
          required: f.required,
          systemKey: f.systemKey,
          options: [],
          validation: {},
          position,
        })),
      },
    },
  });

  return NextResponse.json({ id: event.id }, { status: 201 });
});