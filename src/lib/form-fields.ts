import { prisma } from "./prisma";
import type { FormField } from "@prisma/client";
import type { FieldDef, FieldDraft, FieldKind, FieldRules, SystemKey } from "./form-schema";

export const loadFormFields = (eventId: string) =>
  prisma.formField.findMany({ where: { eventId }, orderBy: { position: "asc" } });

export function toDraft(f: FormField): FieldDraft & { id: string } {
  return {
    id: f.id,
    systemKey: f.systemKey as SystemKey | null,
    label: f.label,
    type: f.type as FieldKind,
    required: f.required,
    options: (f.options as string[] | null) ?? [],
    validation: (f.validation as FieldRules | null) ?? {},
  };
}

/** Shape used by the public page and registration API (Steps 9+). */
export function toFieldDef(f: FormField): FieldDef {
  const d = toDraft(f);
  return { id: d.id, label: d.label, type: d.type, required: d.required, options: d.options, validation: d.validation };
}