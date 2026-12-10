import type { CSSProperties, ReactNode } from "react";
import { FONTS, FONT_VARS } from "@/lib/fonts";
import { formatEventDate, readableOn, type PageConfig, type PageEvent, type Section } from "@/lib/page-config";

const muted: CSSProperties = { color: "color-mix(in srgb, var(--tx) 70%, transparent)" };
const line: CSSProperties = { borderColor: "color-mix(in srgb, var(--tx) 18%, transparent)" };
const primaryBtn: CSSProperties = { backgroundColor: "var(--p)", color: "var(--on-p)" };
const btn = "inline-block rounded-md px-5 py-2.5 text-sm font-semibold";
const card = "rounded-lg border p-4";

function Img({ src, alt = "", className }: { src: string; alt?: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" className={className} />;
}

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="mb-4 border-l-4 pl-3 text-2xl font-bold" style={{ borderColor: "var(--p)" }}>{children}</h2>;
}

export function RegistrationPlaceholder() {
  return (
    <div className="rounded-lg border border-dashed p-6 text-center text-sm" style={{ ...line, ...muted }}>
      The ticket selection and registration form appear here once the page is live.
    </div>
  );
}

function Hero({ event, config }: { event: PageEvent; config: PageConfig }) {
  const modern = config.template === "modern";
  const image = config.hero.imageUrl || event.bannerUrl;
  const meta = [
    formatEventDate(event.date),
    `${event.startTime} – ${event.endTime}`,
    event.mode === "ONLINE" ? "Online event" : event.venue,
  ].filter(Boolean) as string[];
  const cta: CSSProperties = modern && !image ? { backgroundColor: "#ffffff", color: "#111827" } : primaryBtn;

  const content = (
    <div className={modern ? "mx-auto max-w-5xl px-5 py-20 md:py-28" : "mx-auto max-w-3xl px-5 py-10 text-center"}>
      {event.logoUrl && (
        <Img src={event.logoUrl} alt={`${event.name} logo`} className={`mb-4 h-16 w-16 rounded-lg object-cover ${modern ? "" : "mx-auto"}`} />
      )}
      <p className="mb-2 text-sm font-semibold uppercase tracking-wide" style={modern ? undefined : { color: "var(--p)" }}>
        {event.category}
      </p>
      <h1 className="text-3xl font-bold leading-tight md:text-5xl">{config.hero.heading}</h1>
      {config.hero.subheading && (
        <p className={`mt-3 max-w-2xl text-lg md:text-xl ${modern ? "" : "mx-auto"}`} style={modern ? { opacity: 0.9 } : muted}>
          {config.hero.subheading}
        </p>
      )}
      <ul className={`mt-5 flex flex-wrap gap-x-5 gap-y-1 text-sm ${modern ? "" : "justify-center"}`}>
        {meta.map((m) => <li key={m}>{m}</li>)}
      </ul>
      <a href="#register" className={`${btn} mt-6`} style={cta}>Register now</a>
    </div>
  );

  if (modern)
    return (
      <header className="relative isolate overflow-hidden" style={{ backgroundColor: "var(--p)", color: image ? "#ffffff" : "var(--on-p)" }}>
        {image && (
          <>
            <Img src={image} className="absolute inset-0 -z-10 h-full w-full object-cover" />
            <div className="absolute inset-0 -z-10 bg-black/55" />
          </>
        )}
        {content}
      </header>
    );

  return (
    <header>
      {image ? <Img src={image} className="h-56 w-full object-cover md:h-80" /> : <div className="h-20 md:h-28" style={{ backgroundColor: "var(--p)" }} />}
      {content}
    </header>
  );
}

/** Returns null for empty sections so visitors never see a heading with nothing under it. */
function renderSection(s: Section, event: PageEvent): ReactNode {
  switch (s.type) {
    case "about": {
      const highlights = s.data.highlights.filter((h) => h.trim());
      if (!s.data.body && !highlights.length && !event.images.length && !event.videoUrl) return null;
      return (
        <>
          {s.data.body && <p className="whitespace-pre-line leading-relaxed">{s.data.body}</p>}
          {highlights.length > 0 && (
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {highlights.map((h, i) => (
                <li key={i} className={`${card} flex gap-2`} style={line}>
                  <span style={{ color: "var(--p)" }} aria-hidden>✓</span>{h}
                </li>
              ))}
            </ul>
          )}
          {event.images.length > 0 && (
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
              {event.images.map((u) => <Img key={u} src={u} className="aspect-video w-full rounded-lg object-cover" />)}
            </div>
          )}
          {event.videoUrl && (
            <a href={event.videoUrl} target="_blank" rel="noopener noreferrer" className={`${btn} mt-6`} style={primaryBtn}>
              ▶ Watch the promo video
            </a>
          )}
        </>
      );
    }
    case "schedule":
      if (!s.data.items.length) return null;
      return (
        <ol className="space-y-4">
          {s.data.items.map((it, i) => (
            <li key={i} className="flex gap-4">
              <span className="w-24 shrink-0 font-semibold" style={{ color: "var(--p)" }}>{it.time}</span>
              <div>
                <p className="font-medium">{it.title}</p>
                {it.description && <p className="text-sm" style={muted}>{it.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      );
    case "speakers":
      if (!s.data.items.length) return null;
      return (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {s.data.items.map((p, i) => (
            <div key={i} className={`${card} text-center`} style={line}>
              {p.photoUrl ? (
                <Img src={p.photoUrl} alt={p.name} className="mx-auto mb-3 h-24 w-24 rounded-full object-cover" />
              ) : (
                <div className="mx-auto mb-3 grid h-24 w-24 place-items-center rounded-full text-2xl font-bold" style={primaryBtn}>
                  {p.name.charAt(0).toUpperCase()}
                </div>
              )}
              <p className="font-semibold">{p.name}</p>
              {p.role && <p className="text-sm" style={{ color: "var(--p)" }}>{p.role}</p>}
              {p.bio && <p className="mt-2 text-sm" style={muted}>{p.bio}</p>}
            </div>
          ))}
        </div>
      );
    case "sponsors":
      if (!s.data.items.length) return null;
      return (
        <div className="flex flex-wrap items-center gap-6">
          {s.data.items.map((sp, i) => {
            const inner = sp.logoUrl ? <Img src={sp.logoUrl} alt={sp.name} className="h-12 w-auto object-contain" /> : <span className="font-semibold">{sp.name}</span>;
            return sp.website ? (
              <a key={i} href={sp.website} target="_blank" rel="noopener noreferrer" title={sp.name}>{inner}</a>
            ) : (
              <div key={i} title={sp.name}>{inner}</div>
            );
          })}
        </div>
      );
    case "venue":
      return (
        <div className={`${card} space-y-2`} style={line}>
          {event.mode === "ONLINE" ? (
            <>
              <p className="font-medium">Online event</p>
              <p className="text-sm" style={muted}>The joining link will be shared with registered participants.</p>
            </>
          ) : (
            <p className="font-medium">{event.venue}</p>
          )}
          {s.data.note && <p className="whitespace-pre-line text-sm" style={muted}>{s.data.note}</p>}
          {s.data.mapLink && (
            <a href={s.data.mapLink} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-medium underline" style={{ color: "var(--p)" }}>
              View on map
            </a>
          )}
        </div>
      );
    case "faqs":
      if (!s.data.items.length) return null;
      return (
        <div className="space-y-2">
          {s.data.items.map((f, i) => (
            <details key={i} className={card} style={line}>
              <summary className="cursor-pointer font-medium">{f.question}</summary>
              <p className="mt-2 whitespace-pre-line text-sm" style={muted}>{f.answer}</p>
            </details>
          ))}
        </div>
      );
    case "contact":
      return (
        <div className={`${card} space-y-1 text-sm`} style={line}>
          <p className="font-medium">{event.organizerName}</p>
          <p><a href={`mailto:${event.contactEmail}`} className="underline" style={{ color: "var(--p)" }}>{event.contactEmail}</a></p>
          {event.contactPhone && (
            <p><a href={`tel:${event.contactPhone.replace(/[^\d+]/g, "")}`} className="underline" style={{ color: "var(--p)" }}>{event.contactPhone}</a></p>
          )}
          {s.data.note && <p className="whitespace-pre-line pt-1" style={muted}>{s.data.note}</p>}
        </div>
      );
  }
}

export function EventPageView({ event, config, registration }: { event: PageEvent; config: PageConfig; registration: ReactNode }) {
  const { theme } = config;
  const vars = { "--p": theme.primary, "--on-p": readableOn(theme.primary), "--bg": theme.background, "--tx": theme.text } as CSSProperties;

  return (
    <div className={`${FONT_VARS} min-h-screen`} style={{ ...vars, backgroundColor: "var(--bg)", color: "var(--tx)", fontFamily: FONTS[theme.font].family }}>
      <Hero event={event} config={config} />
      <main className={`mx-auto space-y-12 px-5 py-12 ${config.template === "modern" ? "max-w-5xl" : "max-w-3xl"}`}>
        {config.sections.map((s) => {
          const content = renderSection(s, event);
          return content ? (
            <section key={s.type}>
              <Heading>{s.title}</Heading>
              {content}
            </section>
          ) : null;
        })}
        <section id="register" className="scroll-mt-6">
          <Heading>Register</Heading>
          {registration}
        </section>
      </main>
    </div>
  );
}