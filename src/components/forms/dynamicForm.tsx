"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { FieldDef } from "@/lib/form-schema";

export type Answers = Record<string, string | string[]>;
type Props = {
  fields: FieldDef[];
  values: Answers;
  errors?: Record<string, string>;
  onChange: (id: string, value: string | string[]) => void;
  disabled?: boolean;
};

const selectCls = "h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm";

export function DynamicForm({ fields, values, errors = {}, onChange, disabled }: Props) {
  return (
    <div className="space-y-4" >
      {
        fields.map((f) => {
          const id = `f-${f.id}`;
          const v = values[f.id];
          const str = typeof v === "string" ? v : "";
          const arr = Array.isArray(v) ? v : [];
          const star = f.required && <span className="text-red-600" > * </span>;
          const error = errors[f.id] && <p className="text-sm text-red-600" > {errors[f.id]} </p>;

          if (f.type === "RADIO" || f.type === "CHECKBOX") {
            return (
              <fieldset key={f.id} className="space-y-2" disabled={disabled} >
                <legend className="text-sm font-medium" > {f.label}{star} </legend>
                {
                  f.options.map((o) => (
                    <label key={o} className="flex items-center gap-2 text-sm" >
                      {
                        f.type === "RADIO" ? (
                          <input type="radio" name={id} checked={str === o
                          } onChange={() => onChange(f.id, o)} />
                        ) : (
                          <input
                            type="checkbox"
                            checked={arr.includes(o)}
                            onChange={(e) => onChange(f.id, e.target.checked ? [...arr, o] : arr.filter((x) => x !== o))}
                          />
                        )}
                      {o}
                    </label>
                  ))}
                {error}
              </fieldset>
            );
          }

          const r = f.validation;
          return (
            <div key={f.id} className="space-y-1" >
              <Label htmlFor={id}> {f.label}{star} </Label>
              {
                f.type === "TEXTAREA" ? (
                  <Textarea id={id} rows={3} value={str} disabled={disabled} onChange={(e) => onChange(f.id, e.target.value)
                  } />
                ) : f.type === "DROPDOWN" ? (
                  <select id={id} className={selectCls} value={str} disabled={disabled} onChange={(e) => onChange(f.id, e.target.value)}>
                    <option value="" > Select...</option>
                    {f.options.map((o) => <option key={o} > {o} </option>)}
                  </select>
                ) : (
                  <Input
                    id={id}
                    disabled={disabled}
                    value={str}
                    onChange={(e) => onChange(f.id, e.target.value)}
                    type={{ EMAIL: "email", PHONE: "tel", NUMBER: "number", DATE: "date" }[f.type as string] ?? "text"}
                    min={f.type === "NUMBER" ? r.min : undefined}
                    max={f.type === "NUMBER" ? r.max : undefined}
                    maxLength={f.type === "TEXT" ? r.maxLength : undefined}
                  />
                )}
              {error}
            </div>
          );
        })}
    </div>
  );
}