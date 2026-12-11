"use client";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DynamicForm, type Answers } from "@/components/forms/dynamicForm";
import {
  FIELD_TYPES, TYPE_LABELS, PRESETS, DEFAULT_FIELDS, isChoice, cleanRules,
  formFieldsSchema, buildAnswersSchema,
  type FieldDraft, type FieldDef, type FieldKind, type FieldRules,
} from "@/lib/form-schema";

type Row = FieldDraft & { key: string };
const selectCls = "h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm";
const BLANK: FieldDraft = { systemKey: null, label: "", type: "TEXT", required: false, options: [], validation: {} };

export function FormBuilder({ eventId, initial, hasRegistrations }: {
  eventId: string; initial: FieldDraft[]; hasRegistrations: boolean;
}) {
  const counter = useRef(0);
  const newKey = () => `new-${counter.current++}`; // deterministic, so SSR and client agree
  const [rows, setRows] = useState<Row[]>(() => {
    const list: FieldDraft[] = initial.length ? initial : DEFAULT_FIELDS;
    return list.map((f) => ({ ...f, key: f.id ?? newKey() }));
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  // preview state
  const [pv, setPv] = useState<Answers>({});
  const [pe, setPe] = useState<Record<string, string>>({});
  const [pok, setPok] = useState(false);

  const patch = (i: number, p: Partial<Row>) => setRows((prev) => prev.map((r, j) => (j === i ? { ...r, ...p } : r)));
  const move = (i: number, d: number) =>
    setRows((p) => {
      const j = i + d;
      if (j < 0 || j >= p.length) return p;
      const c = [...p];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });
  const add = (t: FieldDraft) => setRows((p) => [...p, { ...t, key: newKey() }]);
  const err = (k: string) => errors[k] && <p className="text-sm text-red-600">{errors[k]}</p>;

  const ruleInput = (i: number, k: keyof FieldRules, label: string) => (
    <div className="space-y-1">
      <Label htmlFor={`${k}${i}`}>{label}</Label>
      <Input
        id={`${k}${i}`} type="number" value={rows[i].validation[k] ?? ""}
        onChange={(e) => patch(i, { validation: { ...rows[i].validation, [k]: e.target.value === "" ? undefined : Number(e.target.value) } })}
      />
    </div>
  );

  async function save() {
    const payload = {
      fields: rows.map((r) => ({
        id: r.id, systemKey: r.systemKey, label: r.label, type: r.type, required: r.required,
        options: isChoice(r.type) ? r.options.map((o) => o.trim()).filter(Boolean) : [],
        validation: cleanRules(r.type, r.validation),
      })),
    };
    const parsed = formFieldsSchema.safeParse(payload);
    setSaved(false);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const i of parsed.error.issues) {
        const k = i.path.join(".");
        if (!errs[k]) errs[k] = i.message;
      }
      return setErrors(errs);
    }
    setErrors({}); setFormError(""); setLoading(true);
    const res = await fetch(`/api/events/${eventId}/form`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setFormError(data.error);
    setRows((data.fields as FieldDraft[]).map((f) => ({ ...f, key: f.id! })));
    setSaved(true);
  }

  // ---- preview ----
  const defs: FieldDef[] = rows.map((r) => ({
    id: r.key, label: r.label.trim() || "Untitled field", type: r.type, required: r.required,
    options: r.options.map((o) => o.trim()).filter(Boolean), validation: cleanRules(r.type, r.validation),
  }));

  function testPreview() {
    const r = buildAnswersSchema(defs).safeParse(pv);
    if (r.success) { setPe({}); setPok(true); return; }
    const errs: Record<string, string> = {};
    for (const i of r.error.issues) {
      const k = String(i.path[0]);
      if (!errs[k]) errs[k] = i.message;
    }
    setPe(errs); setPok(false);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-4">
        <section className="space-y-2 rounded-xl border bg-background p-4">
          <p className="text-sm font-medium">Quick add</p>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((t) => (
              <Button
                key={t.label} type="button" variant="outline" size="sm"
                disabled={rows.some((r) => r.label.trim().toLowerCase() === t.label.toLowerCase())}
                onClick={() => add(t)}
              >
                + {t.label}
              </Button>
            ))}
            <Button type="button" size="sm" onClick={() => add(BLANK)}>+ Custom field</Button>
          </div>
        </section>

        {rows.map((r, i) => {
          const lockedRow = r.systemKey === "name" || r.systemKey === "email";
          const hasData = hasRegistrations && !!r.id;
          return (
            <div key={r.key} className="space-y-3 rounded-lg border bg-background p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Field {i + 1}{lockedRow && " · required by the platform"}
                </span>
                <div className="flex gap-1">
                  <Button type="button" variant="ghost" size="sm" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</Button>
                  <Button type="button" variant="ghost" size="sm" aria-label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>↓</Button>
                  <Button
                    type="button" variant="ghost" size="sm" disabled={lockedRow || hasData}
                    title={hasData ? "Has answers, can't be removed" : undefined}
                    onClick={() => setRows((p) => p.filter((_, j) => j !== i))}
                  >
                    Remove
                  </Button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
                <div className="space-y-1">
                  <Label htmlFor={`l${i}`}>Label</Label>
                  <Input id={`l${i}`} value={r.label} onChange={(e) => patch(i, { label: e.target.value })} placeholder="e.g. College name" />
                  {err(`fields.${i}.label`)}
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`t${i}`}>Type</Label>
                  <select
                    id={`t${i}`} className={selectCls} value={r.type} disabled={lockedRow || hasData}
                    onChange={(e) => patch(i, { type: e.target.value as FieldKind })}
                  >
                    {FIELD_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={r.required} disabled={lockedRow} onChange={(e) => patch(i, { required: e.target.checked })} />
                Required
              </label>

              {isChoice(r.type) && (
                <div className="space-y-1">
                  <Label htmlFor={`o${i}`}>Options (one per line)</Label>
                  <Textarea id={`o${i}`} rows={4} value={r.options.join("\n")} onChange={(e) => patch(i, { options: e.target.value.split("\n") })} />
                  {err(`fields.${i}.options`)}
                </div>
              )}
              {(r.type === "TEXT" || r.type === "TEXTAREA") && (
                <div className="grid grid-cols-2 gap-3">{ruleInput(i, "minLength", "Min length")}{ruleInput(i, "maxLength", "Max length")}</div>
              )}
              {r.type === "NUMBER" && (
                <div className="grid grid-cols-2 gap-3">{ruleInput(i, "min", "Min value")}{ruleInput(i, "max", "Max value")}</div>
              )}
              {err(`fields.${i}.validation`)}
            </div>
          );
        })}

        {err("fields")}
        {formError && <p className="text-sm text-red-600">{formError}</p>}
        <div className="flex items-center gap-3">
          <Button onClick={save} disabled={loading}>{loading ? "Saving..." : "Save form"}</Button>
          {saved && <span className="text-sm text-green-700">Saved</span>}
        </div>
      </div>

      <aside className="h-fit space-y-4 rounded-xl border bg-background p-4 lg:sticky lg:top-4">
        <h2 className="font-semibold">Live preview</h2>
        <DynamicForm
          fields={defs} values={pv} errors={pe}
          onChange={(id, v) => { setPv((p) => ({ ...p, [id]: v })); setPok(false); }}
        />
        <Button type="button" variant="outline" size="sm" onClick={testPreview}>Test validation</Button>
        {pok && <p className="text-sm text-green-700">All answers are valid.</p>}
      </aside>
    </div>
  );
}