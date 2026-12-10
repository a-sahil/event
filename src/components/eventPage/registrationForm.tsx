"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DynamicForm, type Answers } from "@/components/forms/dynamicForm";
import { buildAnswersSchema, type FieldDef } from "@/lib/form-schema";

type Category = { id: string; name: string; description: string | null; remaining: number };
type Props = {
  slug: string; open: boolean; reason: string | null; totalRemaining: number;
  categories: Category[]; fields: FieldDef[];
};

export function RegistrationForm({ slug, open, reason, totalRemaining, categories, fields }: Props) {
  const router = useRouter();
  const [ticket, setTicket] = useState(categories.find((c) => c.remaining > 0)?.id ?? "");
  const [values, setValues] = useState<Answers>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  // Always a light card, so inputs stay readable whatever theme the organizer picked
  const shell = "rounded-lg border bg-white p-5 text-gray-900 shadow-sm";

  if (!open)
    return (
      <div className={shell}>
        <p className="font-medium">{reason ?? "Registrations are not open"}</p>
        <p className="mt-1 text-sm text-gray-600">Check back later or contact the organizer.</p>
      </div>
    );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!ticket) return setFormError("Choose a ticket category");

    const parsed = buildAnswersSchema(fields).safeParse(values);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const i of parsed.error.issues) {
        const k = String(i.path[0]);
        if (!errs[k]) errs[k] = i.message;
      }
      setErrors(errs);
      return setFormError("Please fix the highlighted fields");
    }
    setErrors({}); setLoading(true);

    const res = await fetch(`/api/public/events/${slug}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketCategoryId: ticket, answers: parsed.data }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoading(false);
      setFormError(data.error);
      setErrors(data.fieldErrors ?? {});
      if (res.status === 409) router.refresh(); // seats may have changed, reload the numbers
      return;
    }
    router.push(`/event/${slug}/registered/${data.code}`); // keep the button disabled until we navigate
  }

  return (
    <form noValidate onSubmit={submit} className={`${shell} space-y-6`}>
      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <p className="text-sm font-medium">Choose your ticket</p>
          <p className={`text-sm ${totalRemaining <= 10 ? "font-medium text-amber-700" : "text-gray-600"}`}>
            {totalRemaining} seat{totalRemaining === 1 ? "" : "s"} left
          </p>
        </div>
        <div className="grid gap-2">
          {categories.map((c) => (
            <label
              key={c.id}
              className={`flex items-start gap-3 rounded-md border p-3 ${c.remaining <= 0 ? "opacity-50" : "cursor-pointer"} ${ticket === c.id ? "border-gray-900 ring-1 ring-gray-900" : ""}`}
            >
              <input type="radio" name="ticket" className="mt-1" checked={ticket === c.id} disabled={c.remaining <= 0} onChange={() => setTicket(c.id)} />
              <span className="flex-1">
                <span className="block font-medium">{c.name}</span>
                {c.description && <span className="block text-sm text-gray-600">{c.description}</span>}
              </span>
              <span className="text-sm text-gray-600">{c.remaining <= 0 ? "Sold out" : `${c.remaining} left`}</span>
            </label>
          ))}
        </div>
      </div>

      <DynamicForm
        fields={fields} values={values} errors={errors} disabled={loading}
        onChange={(id, v) => setValues((p) => ({ ...p, [id]: v }))}
      />

      {formError && <p role="alert" className="text-sm text-red-600">{formError}</p>}
      <Button type="submit" className="w-full" disabled={loading}>{loading ? "Registering..." : "Complete registration"}</Button>
    </form>
  );
}