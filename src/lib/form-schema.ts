import { z } from "zod";
import { phoneRegex } from "./validators";

export const FIELD_TYPES = ["TEXT", "TEXTAREA", "EMAIL", "PHONE", "NUMBER", "DROPDOWN", "RADIO", "CHECKBOX", "DATE"] as const;
export type FieldKind = (typeof FIELD_TYPES)[number];
export type SystemKey = "name" | "email" | "phone";

export const TYPE_LABELS: Record<FieldKind, string> = {
  TEXT: "Short text", TEXTAREA: "Long text", EMAIL: "Email", PHONE: "Phone", NUMBER: "Number",
  DROPDOWN: "Dropdown", RADIO: "Radio buttons", CHECKBOX: "Checkboxes", DATE: "Date",
};

export const isChoice = (t: FieldKind) => t === "DROPDOWN" || t === "RADIO" || t === "CHECKBOX";
const isText = (t: FieldKind) => t === "TEXT" || t === "TEXTAREA";

export type FieldRules = { minLength?: number; maxLength?: number; min?: number; max?: number };
export type FieldDef = { id: string; label: string; type: FieldKind; required: boolean; options: string[]; validation: FieldRules };
export type FieldTemplate = { systemKey: SystemKey | null; label: string; type: FieldKind; required: boolean; options: string[]; validation: FieldRules };
export type FieldDraft = FieldTemplate & { id?: string };

export const SYSTEM_RULES: Record<SystemKey, { type: FieldKind; required: boolean }> = {
  name: { type: "TEXT", required: true },
  email: { type: "EMAIL", required: true },
  phone: { type: "PHONE", required: false },
};

/** Drop rules that make no sense for the type (e.g. min length on a number). */
export function cleanRules(type: FieldKind, r: FieldRules): FieldRules {
  const out: FieldRules = {};
  if (isText(type)) {
    if (r.minLength !== undefined) out.minLength = r.minLength;
    if (r.maxLength !== undefined) out.maxLength = r.maxLength;
  }
  if (type === "NUMBER") {
    if (r.min !== undefined) out.min = r.min;
    if (r.max !== undefined) out.max = r.max;
  }
  return out;
}

// ---------- presets ----------
const f = (label: string, type: FieldKind, extra: Partial<FieldTemplate> = {}): FieldTemplate =>
  ({ systemKey: null, label, type, required: false, options: [], validation: {}, ...extra });

export const DEFAULT_FIELDS: FieldTemplate[] = [
  f("Full name", "TEXT", { systemKey: "name", required: true }),
  f("Email", "EMAIL", { systemKey: "email", required: true }),
];

export const PRESETS: FieldTemplate[] = [
  f("Phone number", "PHONE", { systemKey: "phone" }),
  f("College / University", "TEXT"),
  f("Course / Branch", "TEXT"),
  f("Year of study", "DROPDOWN", { options: ["1st year", "2nd year", "3rd year", "4th year", "Other"] }),
  f("Company", "TEXT"),
  f("Designation", "TEXT"),
  f("Age", "NUMBER", { validation: { min: 10, max: 100 } }),
  f("Gender", "RADIO", { options: ["Male", "Female", "Other", "Prefer not to say"] }),
  f("Address", "TEXTAREA"),
];

// ---------- schema for saving the builder ----------
export const formFieldsSchema = z
  .object({
    fields: z
      .array(
        z.object({
          id: z.string().optional(),
          systemKey: z.enum(["name", "email", "phone"]).nullable().optional(),
          label: z.string().trim().min(1, "Enter a label").max(100),
          type: z.enum(FIELD_TYPES),
          required: z.boolean(),
          options: z.array(z.string().trim().min(1).max(100)).max(30),
          validation: z.object({
            minLength: z.number().int().min(0).max(5000).optional(),
            maxLength: z.number().int().min(1).max(5000).optional(),
            min: z.number().optional(),
            max: z.number().optional(),
          }),
        })
      )
      .min(2)
      .max(30, "Maximum 30 fields"),
  })
  .superRefine((d, ctx) => {
    const add = (i: number, key: string, message: string) =>
      ctx.addIssue({ code: "custom", path: ["fields", i, key], message });
    const labels = new Set<string>();
    d.fields.forEach((fl, i) => {
      const l = fl.label.toLowerCase();
      if (labels.has(l)) add(i, "label", "Labels must be unique");
      labels.add(l);
      if (isChoice(fl.type)) {
        const min = fl.type === "CHECKBOX" ? 1 : 2;
        if (fl.options.length < min) add(i, "options", `Add at least ${min} option${min > 1 ? "s" : ""}`);
        else if (new Set(fl.options.map((o) => o.toLowerCase())).size !== fl.options.length)
          add(i, "options", "Options must be unique");
      }
      const r = fl.validation;
      if (r.minLength !== undefined && r.maxLength !== undefined && r.minLength > r.maxLength)
        add(i, "validation", "Min length is greater than max length");
      if (r.min !== undefined && r.max !== undefined && r.min > r.max)
        add(i, "validation", "Min is greater than max");
    });
  });

// ---------- schema built FROM saved fields (client + server) ----------
function textField(fd: FieldDef) {
  const r = fd.validation;
  return z
    .preprocess((v) => (v == null ? "" : typeof v === "number" ? String(v) : v), z.string().trim())
    .superRefine((val, ctx) => {
      const fail = (message: string) => ctx.addIssue({ code: "custom", message });
      if (val === "") {
        if (fd.required) fail(`${fd.label} is required`);
        return;
      }
      switch (fd.type) {
        case "EMAIL":
          if (!z.string().email().safeParse(val).success) fail("Enter a valid email");
          break;
        case "PHONE":
          if (!phoneRegex.test(val)) fail("Enter a valid phone number");
          break;
        case "DATE": {
          const d = new Date(`${val}T00:00:00Z`);
          if (!/^\d{4}-\d{2}-\d{2}$/.test(val) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== val)
            fail("Pick a valid date");
          break;
        }
        case "NUMBER": {
          const n = Number(val);
          if (!Number.isFinite(n)) fail("Enter a valid number");
          else if (r.min !== undefined && n < r.min) fail(`Must be at least ${r.min}`);
          else if (r.max !== undefined && n > r.max) fail(`Must be at most ${r.max}`);
          break;
        }
        case "DROPDOWN":
        case "RADIO":
          if (!fd.options.includes(val)) fail("Choose one of the options");
          break;
      }
      const max = isText(fd.type) ? (r.maxLength ?? (fd.type === "TEXTAREA" ? 2000 : 300)) : 300;
      if (val.length > max) fail(`Maximum ${max} characters`);
      if (isText(fd.type) && r.minLength && val.length < r.minLength) fail(`At least ${r.minLength} characters`);
    });
}

function checkboxField(fd: FieldDef) {
  return z
    .preprocess((v) => (v == null || v === "" ? [] : v), z.array(z.string()))
    .superRefine((arr, ctx) => {
      if (arr.length === 0) {
        if (fd.required) ctx.addIssue({ code: "custom", message: `${fd.label} is required` });
        return;
      }
      if (arr.some((a) => !fd.options.includes(a)) || new Set(arr).size !== arr.length)
        ctx.addIssue({ code: "custom", message: "Invalid selection" });
    });
}

/** Unknown keys are stripped, so answers for fields of other events never get saved. */
export function buildAnswersSchema(fields: FieldDef[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const fd of fields) shape[fd.id] = fd.type === "CHECKBOX" ? checkboxField(fd) : textField(fd);
  return z.object(shape);
}