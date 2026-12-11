"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/imageUpload";
import { eventSchema } from "@/lib/validators";

export type EventFormValues = {
  name: string; description: string; category: string; date: string;
  startTime: string; endTime: string; mode: "ONLINE" | "OFFLINE"; venue: string;
  organizerName: string; contactEmail: string; contactPhone: string;
  bannerUrl: string; logoUrl: string; images: string[]; videoUrl: string;
};

const EMPTY: EventFormValues = {
  name: "", description: "", category: "", date: "", startTime: "", endTime: "",
  mode: "OFFLINE", venue: "", organizerName: "", contactEmail: "", contactPhone: "",
  bannerUrl: "", logoUrl: "", images: [], videoUrl: "",
};

const STEPS = [
  { title: "Basic details", fields: ["name", "description", "category", "date", "startTime", "endTime", "mode", "venue", "organizerName", "contactEmail", "contactPhone"] },
  { title: "Media", fields: ["bannerUrl", "logoUrl", "images", "videoUrl"] },
  { title: "Review", fields: [] as string[] },
];
const CATEGORIES = ["Tech", "Workshop", "Conference", "Cultural", "Sports", "Business", "Other"];
const selectCls = "h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm";

export function EventForm({ eventId, initial }: { eventId?: string; initial?: EventFormValues }) {
  const router = useRouter();
  const [v, setV] = useState<EventFormValues>(initial ?? EMPTY);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = <K extends keyof EventFormValues>(k: K, val: EventFormValues[K]) =>
    setV((p) => ({ ...p, [k]: val }));

  function collectErrors() {
    const r = eventSchema.safeParse(v);
    const errs: Record<string, string> = {};
    if (!r.success)
      for (const i of r.error.issues) {
        const k = String(i.path[0]);
        if (!errs[k]) errs[k] = i.message;
      }
    return errs;
  }

  function next() {
    const all = collectErrors();
    const mine = Object.fromEntries(Object.entries(all).filter(([k]) => STEPS[step].fields.includes(k)));
    setErrors(mine);
    if (Object.keys(mine).length === 0) setStep(step + 1);
  }

  async function submit() {
    const all = collectErrors();
    if (Object.keys(all).length) {
      setErrors(all);
      setStep(STEPS.findIndex((s) => s.fields.some((f) => f in all)));
      return;
    }
    setLoading(true); setFormError("");
    const res = await fetch(eventId ? `/api/events/${eventId}` : "/api/events", {
      method: eventId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(v),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setFormError(data.error);
      if (data.fields) setErrors(Object.fromEntries(Object.entries(data.fields).map(([k, m]) => [k, (m as string[])[0]])));
      return;
    }
    router.push(`/dashboard/events/${eventId ?? data.id}`);
    router.refresh();
  }

  const err = (k: string) => errors[k] && <p className="text-sm text-red-600">{errors[k]}</p>;
  const text = (k: keyof EventFormValues, label: string, type = "text") => (
    <div className="space-y-1">
      <Label htmlFor={k}>{label}</Label>
      <Input id={k} type={type} value={v[k] as string} onChange={(e) => set(k, e.target.value as never)}
        min={k === "date" && !eventId ? new Date().toISOString().slice(0, 10) : undefined} />
      {err(k)}
    </div>
  );

  return (
    <div className="space-y-6 rounded-xl border bg-background p-6">
      <ol className="flex gap-2 text-sm">
        {STEPS.map((s, i) => (
          <li key={s.title} className={`flex-1 rounded-md px-3 py-2 text-center ${i === step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
            {i + 1}. {s.title}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="space-y-4">
          {text("name", "Event name")}
          <div className="space-y-1">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" rows={4} value={v.description} onChange={(e) => set("description", e.target.value)} />
            {err("description")}
          </div>
          <div className="space-y-1">
            <Label htmlFor="category">Category</Label>
            <select id="category" className={selectCls} value={v.category} onChange={(e) => set("category", e.target.value)}>
              <option value="">Select...</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            {err("category")}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {text("date", "Date", "date")}
            {text("startTime", "Start time", "time")}
            {text("endTime", "End time", "time")}
          </div>
          <div className="space-y-1">
            <Label htmlFor="mode">Mode</Label>
            <select id="mode" className={selectCls} value={v.mode} onChange={(e) => set("mode", e.target.value as "ONLINE" | "OFFLINE")}>
              <option value="OFFLINE">Offline (in person)</option>
              <option value="ONLINE">Online</option>
            </select>
          </div>
          {text("venue", v.mode === "ONLINE" ? "Meeting link" : "Venue / location")}
          {text("organizerName", "Organizer name")}
          <div className="grid gap-4 sm:grid-cols-2">
            {text("contactEmail", "Contact email", "email")}
            {text("contactPhone", "Contact phone (optional)", "tel")}
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-6">
          <ImageUpload label="Event banner" purpose="event" value={v.bannerUrl} onChange={(u) => set("bannerUrl", u)} />
          {err("bannerUrl")}
          <ImageUpload label="Event logo" purpose="event" value={v.logoUrl} onChange={(u) => set("logoUrl", u)} />
          <div className="space-y-2">
            <p className="text-sm font-medium">Gallery images (up to 6)</p>
            <div className="flex flex-wrap gap-3">
              {v.images.map((u, i) => (
                <div key={u} className="space-y-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u} alt="" className="h-20 w-28 rounded-md border object-cover" />
                  <Button type="button" variant="ghost" size="sm" onClick={() => set("images", v.images.filter((_, j) => j !== i))}>Remove</Button>
                </div>
              ))}
            </div>
            {v.images.length < 6 && (
              <ImageUpload label="" purpose="event" value="" onChange={(u) => u && set("images", [...v.images, u])} />
            )}
            {err("images")}
          </div>
          {text("videoUrl", "Promotional video link (optional)", "url")}
        </div>
      )}

      {step === 2 && (
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          {[
            ["Name", v.name], ["Category", v.category], ["Date", v.date],
            ["Time", `${v.startTime} - ${v.endTime}`], ["Mode", v.mode.toLowerCase()],
            [v.mode === "ONLINE" ? "Link" : "Venue", v.venue], ["Organizer", v.organizerName],
            ["Contact", [v.contactEmail, v.contactPhone].filter(Boolean).join(" · ")],
            ["Images", `${v.images.length} gallery image(s)`], ["Video", v.videoUrl || "None"],
          ].map(([k, val]) => (
            <div key={k}><dt className="text-muted-foreground">{k}</dt><dd className="break-words font-medium">{val}</dd></div>
          ))}
          {v.bannerUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={v.bannerUrl} alt="" className="col-span-full h-40 w-full rounded-md object-cover" />
          )}
        </dl>
      )}

      {formError && <p className="text-sm text-red-600">{formError}</p>}

      <div className="flex justify-between">
        <Button type="button" variant="outline" disabled={step === 0 || loading} onClick={() => setStep(step - 1)}>Back</Button>
        {step < 2 ? (
          <Button type="button" onClick={next}>Next</Button>
        ) : (
          <Button type="button" onClick={submit} disabled={loading}>
            {loading ? "Saving..." : eventId ? "Save changes" : "Create event"}
          </Button>
        )}
      </div>
    </div>
  );
}