"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ticketsSchema } from "@/lib/validators";

type Cat = { id?: string; name: string; description: string; quantity: string; sold: number };
type Props = {
  eventId: string;
  initial: { maxRegistrations: number | null; regStartsAt: string | null; regEndsAt: string | null; categories: { id: string; name: string; description: string | null; quantity: number; sold: number }[] };
};

// <input type="datetime-local"> works in the browser's local time, so convert on the client only
const toLocal = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const toIso = (local: string) => (local ? new Date(local).toISOString() : null);

export function TicketsForm({ eventId, initial }: Props) {
  const router = useRouter();
  const [maxReg, setMaxReg] = useState(initial.maxRegistrations?.toString() ?? "");
  const [start, setStart] = useState(toLocal(initial.regStartsAt));
  const [end, setEnd] = useState(toLocal(initial.regEndsAt));
  const [cats, setCats] = useState<Cat[]>(
    initial.categories.length
      ? initial.categories.map((c) => ({ id: c.id, name: c.name, description: c.description ?? "", quantity: String(c.quantity), sold: c.sold }))
      : [{ name: "General", description: "", quantity: "100", sold: 0 }]
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const setCat = (i: number, patch: Partial<Cat>) =>
    setCats((p) => p.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const err = (k: string) => errors[k] && <p className="text-sm text-red-600">{errors[k]}</p>;
  const num = (s: string) => (s.trim() === "" ? NaN : Number(s));
  const totalQty = cats.reduce((s, c) => s + (Number(c.quantity) || 0), 0);

  async function submit() {
    const payload = {
      maxRegistrations: maxReg.trim() === "" ? null : num(maxReg),
      regStartsAt: toIso(start),
      regEndsAt: toIso(end),
      categories: cats.map((c) => ({ id: c.id, name: c.name, description: c.description, quantity: num(c.quantity) })),
    };
    const parsed = ticketsSchema.safeParse(payload);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const i of parsed.error.issues) {
        const k = i.path.join(".");
        if (!errs[k]) errs[k] = i.message;
      }
      return setErrors(errs);
    }
    setErrors({}); setFormError(""); setLoading(true);
    const res = await fetch(`/api/events/${eventId}/tickets`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setFormError(data.error);
    router.push(`/dashboard/events/${eventId}`);
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <section className="space-y-4 rounded-xl border bg-background p-5">
        <h2 className="text-lg font-semibold">Registration window and limit</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1">
            <Label htmlFor="max">Max registrations (optional)</Label>
            <Input id="max" inputMode="numeric" value={maxReg} onChange={(e) => setMaxReg(e.target.value)} placeholder="No limit" />
            {err("maxRegistrations")}
          </div>
          <div className="space-y-1">
            <Label htmlFor="start">Registration opens</Label>
            <Input id="start" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} suppressHydrationWarning />
            {err("regStartsAt")}
          </div>
          <div className="space-y-1">
            <Label htmlFor="end">Registration closes</Label>
            <Input id="end" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} suppressHydrationWarning />
            {err("regEndsAt")}
          </div>
        </div>
        <p className="text-sm text-muted-foreground">Leave dates empty for no restriction.</p>
      </section>

      <section className="space-y-4 rounded-xl border bg-background p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Ticket categories</h2>
          <span className="text-sm text-muted-foreground">Total seats across categories: {totalQty}</span>
        </div>
        {err("categories")}

        {cats.map((c, i) => (
          <div key={c.id ?? i} className="space-y-3 rounded-lg border p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
              <div className="space-y-1">
                <Label htmlFor={`n${i}`}>Name</Label>
                <Input id={`n${i}`} value={c.name} onChange={(e) => setCat(i, { name: e.target.value })} placeholder="e.g. Student Pass" />
                {err(`categories.${i}.name`)}
              </div>
              <div className="space-y-1">
                <Label htmlFor={`q${i}`}>Quantity</Label>
                <Input id={`q${i}`} inputMode="numeric" value={c.quantity} onChange={(e) => setCat(i, { quantity: e.target.value })} />
                {err(`categories.${i}.quantity`)}
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor={`d${i}`}>Description (optional)</Label>
              <Input id={`d${i}`} value={c.description} onChange={(e) => setCat(i, { description: e.target.value })} placeholder="Who is this ticket for?" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{c.sold} registered</span>
              <Button
                type="button" variant="ghost" size="sm"
                disabled={c.sold > 0 || cats.length === 1}
                title={c.sold > 0 ? "Has registrations, can't be removed" : undefined}
                onClick={() => setCats((p) => p.filter((_, j) => j !== i))}
              >
                Remove
              </Button>
            </div>
          </div>
        ))}

        {cats.length < 10 && (
          <Button type="button" variant="outline" onClick={() => setCats((p) => [...p, { name: "", description: "", quantity: "50", sold: 0 }])}>
            + Add category
          </Button>
        )}
      </section>

      {formError && <p className="text-sm text-red-600">{formError}</p>}
      <Button onClick={submit} disabled={loading}>{loading ? "Saving..." : "Save tickets"}</Button>
    </div>
  );
}