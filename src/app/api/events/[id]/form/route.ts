import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handle, HttpError } from "@/lib/http";
import { requireOwnedEvent } from "@/lib/auth";
import { formFieldsSchema, isChoice, cleanRules, SYSTEM_RULES, type SystemKey } from "@/lib/form-schema";
import { loadFormFields, toDraft } from "@/lib/form-fields";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  const { event } = await requireOwnedEvent(id);
  const { fields } = formFieldsSchema.parse(await req.json());

  await prisma.$transaction(async (tx) => {
    const existing = await tx.formField.findMany({ where: { eventId: event.id } });
    const byId = new Map(existing.map((x) => [x.id, x]));
    const hasRegs = (await tx.registration.count({ where: { eventId: event.id } })) > 0;

    const keep = new Set<string>();
    const keys = new Set<string>();
    for (const f of fields) {
      const cur = f.id ? byId.get(f.id) : undefined; // must belong to THIS event
      if (f.id && !cur) throw new HttpError(400, "Unknown form field");
      if (cur) {
        if (keep.has(cur.id)) throw new HttpError(400, "Duplicate form field");
        keep.add(cur.id);
        if (hasRegs && cur.type !== f.type)
          throw new HttpError(409, `"${cur.label}" already has answers, so its type can't change`);
      }
      // systemKey is fixed at creation: existing fields keep the stored one
      const key = cur ? cur.systemKey : (f.systemKey ?? null);
      if (key) {
        const rule = SYSTEM_RULES[key as SystemKey];
        if (!rule || keys.has(key)) throw new HttpError(400, "Invalid built-in field");
        keys.add(key);
        if (f.type !== rule.type || (rule.required && !f.required))
          throw new HttpError(400, `The ${key} field must be type ${rule.type}${rule.required ? " and required" : ""}`);
      }
    }
    if (!keys.has("name") || !keys.has("email"))
      throw new HttpError(400, "The name and email fields can't be removed");

    if (hasRegs)
      for (const cur of existing)
        if (!keep.has(cur.id)) throw new HttpError(409, `"${cur.label}" already has answers and can't be removed`);

    await tx.formField.deleteMany({ where: { eventId: event.id, id: { notIn: [...keep] } } });

    for (let position = 0; position < fields.length; position++) {
      const f = fields[position];
      const data = {
        label: f.label,
        type: f.type,
        required: f.required,
        options: isChoice(f.type) ? f.options : [],
        validation: cleanRules(f.type, f.validation),
        position,
      };
      if (f.id) await tx.formField.update({ where: { id: f.id }, data });
      else await tx.formField.create({ data: { ...data, eventId: event.id, systemKey: f.systemKey ?? null } });
    }
  });

  // return fresh ids so the builder doesn't create duplicates on the next save
  return NextResponse.json({ fields: (await loadFormFields(event.id)).map(toDraft) });
});