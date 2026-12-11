"use client";
import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/imageUpload";
import { EventPageView, RegistrationPlaceholder } from "@/components/eventPage/eventPageView";
import { FONTS } from "@/lib/fonts";
import {
  FONT_KEYS, TEMPLATES, TEMPLATE_INFO, SECTION_TYPES, SECTION_LABELS, pageConfigSchema, newSection,
  type PageConfig, type PageEvent, type Section, type SectionType,
} from "@/lib/page-config";

const selectCls = "h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm";

function Field({ label, value, onChange, rows, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; rows?: number; placeholder?: string;
}) {
  const id = useId();
  return (
    <div className="space-y-1">
      <Label htmlFor={id}>{label}</Label>
      {rows ? (
        <Textarea id={id} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <Input id={id} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

/** Generic add / remove / reorder list used by schedule, speakers, sponsors and FAQs. */
function ItemList<T extends object>({ items, onChange, make, addLabel, max, children }: {
  items: T[]; onChange: (items: T[]) => void; make: () => T; addLabel: string; max: number;
  children: (item: T, update: (p: Partial<T>) => void) => React.ReactNode;
}) {
  const update = (i: number, p: Partial<T>) => onChange(items.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const c = [...items];
    [c[i], c[j]] = [c[j], c[i]];
    onChange(c);
  };
  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <div key={i} className="space-y-3 rounded-md border p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Item {i + 1}</span>
            <div className="flex gap-1">
              <Button type="button" variant="ghost" size="sm" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</Button>
              <Button type="button" variant="ghost" size="sm" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange(items.filter((_, j) => j !== i))}>Remove</Button>
            </div>
          </div>
          {children(it, (p) => update(i, p))}
        </div>
      ))}
      {items.length < max && <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, make()])}>+ {addLabel}</Button>}
    </div>
  );
}

function SectionEditor({ section: s, onChange }: { section: Section; onChange: (s: Section) => void }) {
  switch (s.type) {
    case "about": {
      const d = s.data;
      const set = (p: Partial<typeof d>) => onChange({ ...s, data: { ...d, ...p } });
      return (
        <>
          <Field label="Description" rows={6} value={d.body} onChange={(v) => set({ body: v })} />
          <Field label="Highlights (one per line, max 10)" rows={4} value={d.highlights.join("\n")} onChange={(v) => set({ highlights: v.split("\n") })} />
          <p className="text-sm text-muted-foreground">Gallery images and the promo video come from your event details.</p>
        </>
      );
    }
    case "schedule":
      return (
        <ItemList items={s.data.items} max={30} addLabel="Add schedule item" make={() => ({ time: "", title: "", description: "" })}
          onChange={(items) => onChange({ ...s, data: { items } })}>
          {(it, up) => (
            <>
              <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
                <Field label="Time" placeholder="10:00 AM" value={it.time} onChange={(v) => up({ time: v })} />
                <Field label="Title" value={it.title} onChange={(v) => up({ title: v })} />
              </div>
              <Field label="Description (optional)" rows={2} value={it.description} onChange={(v) => up({ description: v })} />
            </>
          )}
        </ItemList>
      );
    case "speakers":
      return (
        <ItemList items={s.data.items} max={20} addLabel="Add speaker" make={() => ({ name: "", role: "", bio: "", photoUrl: "" })}
          onChange={(items) => onChange({ ...s, data: { items } })}>
          {(it, up) => (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Name" value={it.name} onChange={(v) => up({ name: v })} />
                <Field label="Role / company" value={it.role} onChange={(v) => up({ role: v })} />
              </div>
              <Field label="Short bio (optional)" rows={2} value={it.bio} onChange={(v) => up({ bio: v })} />
              <ImageUpload label="Photo (optional)" purpose="event" value={it.photoUrl} onChange={(u) => up({ photoUrl: u })} />
            </>
          )}
        </ItemList>
      );
    case "sponsors":
      return (
        <ItemList items={s.data.items} max={20} addLabel="Add sponsor" make={() => ({ name: "", logoUrl: "", website: "" })}
          onChange={(items) => onChange({ ...s, data: { items } })}>
          {(it, up) => (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Name" value={it.name} onChange={(v) => up({ name: v })} />
                <Field label="Website (https, optional)" value={it.website} onChange={(v) => up({ website: v })} />
              </div>
              <ImageUpload label="Logo (optional)" purpose="event" value={it.logoUrl} onChange={(u) => up({ logoUrl: u })} />
            </>
          )}
        </ItemList>
      );
    case "venue":
      return (
        <>
          <p className="text-sm text-muted-foreground">The venue itself comes from your event details. Add extra directions here.</p>
          <Field label="Directions / parking / notes" rows={3} value={s.data.note} onChange={(v) => onChange({ ...s, data: { ...s.data, note: v } })} />
          <Field label="Map link (https, optional)" value={s.data.mapLink} onChange={(v) => onChange({ ...s, data: { ...s.data, mapLink: v } })} />
        </>
      );
    case "faqs":
      return (
        <ItemList items={s.data.items} max={20} addLabel="Add FAQ" make={() => ({ question: "", answer: "" })}
          onChange={(items) => onChange({ ...s, data: { items } })}>
          {(it, up) => (
            <>
              <Field label="Question" value={it.question} onChange={(v) => up({ question: v })} />
              <Field label="Answer" rows={3} value={it.answer} onChange={(v) => up({ answer: v })} />
            </>
          )}
        </ItemList>
      );
    case "contact":
      return (
        <>
          <p className="text-sm text-muted-foreground">Organizer name, email and phone come from your event details.</p>
          <Field label="Extra note (optional)" rows={2} value={s.data.note} onChange={(v) => onChange({ ...s, data: { note: v } })} />
        </>
      );
  }
}

function describe(config: PageConfig, i: { path: PropertyKey[]; message: string }) {
  if (i.path[0] === "sections" && typeof i.path[1] === "number") {
    const s = config.sections[i.path[1]];
    return `${s ? SECTION_LABELS[s.type] : "Sections"}: ${i.message}`;
  }
  return `${i.path.map(String).join(" › ")}: ${i.message}`;
}

export function PageBuilder({ eventId, event, initial }: { eventId: string; event: PageEvent; initial: PageConfig }) {
  const [config, setConfig] = useState(initial);
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(initial));
  const [tab, setTab] = useState<"design" | "sections" | "preview">("design");
  const [open, setOpen] = useState<SectionType | null>("about");
  const [problems, setProblems] = useState<string[]>([]);
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const dirty = JSON.stringify(config) !== savedJson;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const setSection = (i: number, s: Section) => setConfig((c) => ({ ...c, sections: c.sections.map((x, j) => (j === i ? s : x)) }));
  const moveSection = (i: number, d: number) =>
    setConfig((c) => {
      const j = i + d;
      if (j < 0 || j >= c.sections.length) return c;
      const next = [...c.sections];
      [next[i], next[j]] = [next[j], next[i]];
      return { ...c, sections: next };
    });
  const removeSection = (i: number) => {
    if (!window.confirm("Remove this section and its content?")) return;
    setConfig((c) => ({ ...c, sections: c.sections.filter((_, j) => j !== i) }));
  };
  const addSection = (t: SectionType) => {
    setConfig((c) => ({ ...c, sections: [...c.sections, newSection(t)] }));
    setOpen(t);
  };

  async function save() {
    const parsed = pageConfigSchema.safeParse(config);
    if (!parsed.success) {
      const issues = parsed.error.issues;
      setProblems([...new Set(issues.map((i) => describe(config, i)))].slice(0, 6));
      const p = issues[0].path;
      if (p[0] === "sections" && typeof p[1] === "number") {
        setTab("sections");
        setOpen(config.sections[p[1]]?.type ?? null);
      } else if (p[0] !== "sections") setTab("design");
      return;
    }
    setProblems([]); setFormError(""); setLoading(true);
    const res = await fetch(`/api/events/${eventId}/page`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setFormError(data.error);
    setConfig(parsed.data); // reflects trimmed values and removed blank lines
    setSavedJson(JSON.stringify(parsed.data));
  }

  const color = (k: "primary" | "background" | "text", label: string) => (
    <div className="space-y-1">
      <Label htmlFor={`c-${k}`}>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          id={`c-${k}`} type="color" value={config.theme[k]}
          onChange={(e) => setConfig((c) => ({ ...c, theme: { ...c.theme, [k]: e.target.value } }))}
          className="h-9 w-12 cursor-pointer rounded border bg-transparent p-1"
        />
        <code className="text-sm">{config.theme[k]}</code>
      </div>
    </div>
  );

  const missing = SECTION_TYPES.filter((t) => !config.sections.some((s) => s.type === t));
  const tabs = [["design", "1. Design"], ["sections", "2. Sections"], ["preview", "3. Preview"]] as const;

  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b bg-background/90 px-4 py-3 backdrop-blur">
        <div className="flex gap-1">
          {tabs.map(([k, label]) => (
            <Button key={k} type="button" size="sm" variant={tab === k ? "default" : "ghost"} onClick={() => setTab(k)}>{label}</Button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">{dirty ? "Unsaved changes" : "All changes saved"}</span>
          <Button asChild variant="outline" size="sm">
            <Link href={`/dashboard/events/${eventId}/preview`} target="_blank">Open saved preview</Link>
          </Button>
          <Button size="sm" onClick={save} disabled={loading || !dirty}>{loading ? "Saving..." : "Save"}</Button>
        </div>
      </div>

      {(problems.length > 0 || formError) && (
        <div className="space-y-1 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {formError && <p>{formError}</p>}
          {problems.map((p) => <p key={p}>• {p}</p>)}
        </div>
      )}

      {tab === "design" && (
        <div className="space-y-6">
          <section className="space-y-3 rounded-xl border bg-background p-5">
            <h2 className="text-lg font-semibold">Template</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t} type="button" aria-pressed={config.template === t}
                  onClick={() => setConfig((c) => ({ ...c, template: t }))}
                  className={`rounded-lg border p-4 text-left ${config.template === t ? "border-primary ring-2 ring-primary" : ""}`}
                >
                  <p className="font-medium">{TEMPLATE_INFO[t].name}</p>
                  <p className="text-sm text-muted-foreground">{TEMPLATE_INFO[t].blurb}</p>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-4 rounded-xl border bg-background p-5">
            <h2 className="text-lg font-semibold">Colors and font</h2>
            <div className="grid gap-4 sm:grid-cols-4">
              {color("primary", "Accent color")}
              {color("background", "Background")}
              {color("text", "Text")}
              <div className="space-y-1">
                <Label htmlFor="font">Font</Label>
                <select id="font" className={selectCls} value={config.theme.font}
                  onChange={(e) => setConfig((c) => ({ ...c, theme: { ...c.theme, font: e.target.value as PageConfig["theme"]["font"] } }))}>
                  {FONT_KEYS.map((k) => <option key={k} value={k}>{FONTS[k].label}</option>)}
                </select>
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-xl border bg-background p-5">
            <h2 className="text-lg font-semibold">Hero</h2>
            <Field label="Heading" value={config.hero.heading} onChange={(v) => setConfig((c) => ({ ...c, hero: { ...c.hero, heading: v } }))} />
            <Field label="Subheading (optional)" value={config.hero.subheading} onChange={(v) => setConfig((c) => ({ ...c, hero: { ...c.hero, subheading: v } }))} />
            <ImageUpload label="Hero image (defaults to the event banner)" purpose="event" value={config.hero.imageUrl}
              onChange={(u) => setConfig((c) => ({ ...c, hero: { ...c.hero, imageUrl: u } }))} />
          </section>
        </div>
      )}

      {tab === "sections" && (
        <div className="space-y-4">
          {config.sections.length === 0 && <p className="text-sm text-muted-foreground">No sections yet. Add one below.</p>}
          {config.sections.map((s, i) => (
            <div key={s.type} className="rounded-xl border bg-background">
              <div className="flex items-center justify-between gap-2 p-3">
                <button type="button" className="flex-1 text-left font-medium" aria-expanded={open === s.type}
                  onClick={() => setOpen(open === s.type ? null : s.type)}>
                  {open === s.type ? "▾" : "▸"} {s.title}{" "}
                  <span className="text-sm font-normal text-muted-foreground">({SECTION_LABELS[s.type]})</span>
                </button>
                <div className="flex gap-1">
                  <Button type="button" variant="ghost" size="sm" aria-label="Move up" disabled={i === 0} onClick={() => moveSection(i, -1)}>↑</Button>
                  <Button type="button" variant="ghost" size="sm" aria-label="Move down" disabled={i === config.sections.length - 1} onClick={() => moveSection(i, 1)}>↓</Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => removeSection(i)}>Remove</Button>
                </div>
              </div>
              {open === s.type && (
                <div className="space-y-4 border-t p-4">
                  <Field label="Section heading" value={s.title} onChange={(v) => setSection(i, { ...s, title: v })} />
                  <SectionEditor section={s} onChange={(n) => setSection(i, n)} />
                </div>
              )}
            </div>
          ))}
          {missing.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Add a section</p>
              <div className="flex flex-wrap gap-2">
                {missing.map((t) => <Button key={t} type="button" variant="outline" size="sm" onClick={() => addSection(t)}>+ {SECTION_LABELS[t]}</Button>)}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "preview" && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">This is how your page will look, including unsaved changes. Use your browser&apos;s device toolbar to check mobile.</p>
          <div className="overflow-hidden rounded-xl border">
            <EventPageView event={event} config={config} registration={<RegistrationPlaceholder />} />
          </div>
        </div>
      )}
    </div>
  );
}