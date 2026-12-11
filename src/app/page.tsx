import Link from "next/link";
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";

const nav = [
  { href: "#features", label: "Features" },
  { href: "#how", label: "How It Works" },
  { href: "#faq", label: "FAQ" },
];

const features = [
  {
    title: "Custom event pages",
    body: "Build a personalized event page with customizable sections, banners, schedules, speakers, and FAQs. Preview before publishing — no coding required.",
  },
  {
    title: "Ticket and capacity management",
    body: "Create free General, VIP, or Student ticket categories, set capacity limits and registration dates, and automatically prevent overbooking.",
  },
  {
    title: "Flexible registration forms",
    body: "Choose the information you need from attendees with custom fields, configurable options, and required-field validation.",
  },
  {
    title: "QR tickets and confirmations",
    body: "Give attendees a unique registration ID, a downloadable PDF ticket with a QR code, and an email confirmation.",
  },
  {
    title: "Participant management",
    body: "View participant details, search and filter registrations by ticket category or date, and export participant data as CSV.",
  },
  {
    title: "Organizer dashboard",
    body: "Manage upcoming and past events, monitor registration statistics and remaining seats, and control publishing from one dashboard.",
  },
];

const steps = [
  {
    n: "01",
    title: "Create your organization",
    body: "Set up your organization, add your branding, and access your dedicated organizer dashboard.",
  },
  {
    n: "02",
    title: "Build and publish your event",
    body: "Add event details, customize your landing page and registration form, set ticket limits, and preview before publishing.",
  },
  {
    n: "03",
    title: "Share and manage registrations",
    body: "Share your unique public event link. Attendees register for free, receive confirmation, and appear in your participant dashboard.",
  },
];

const events = [
  { name: "TechConnect Summit", when: "12 Apr 2027", where: "Bandra, Mumbai", seats: "240 seats", tag: "Conference" },
  { name: "Product Design Meetup", when: "3 May 2027", where: "Online", seats: "800 seats", tag: "Meetup" },
  { name: "Campus Innovation Fest", when: "18 Jun 2027", where: "Bengaluru", seats: "1,200 seats", tag: "Festival" },
  { name: "Creative Skills Workshop", when: "2 Jul 2027", where: "Indiranagar, Bengaluru", seats: "60 seats", tag: "Workshop" },
];

const faqs = [
  {
    q: "Are event registrations free?",
    a: "Yes. All registrations on Gather are free. Ticket categories help organizers manage access and capacity without requiring payments.",
  },
  {
    q: "Do I need coding skills to create an event page?",
    a: "No. Use the built-in landing page and registration form builders to customize your event before publishing.",
  },
  {
    q: "What is Gather?",
    a: "Gather is an event management and registration platform for organizations. Create custom event pages, collect registrations, manage tickets, and track participants from one dashboard.",
  },
  {
    q: "Can an event be online?",
    a: "Yes. Gather supports both online and in-person events. Organizers can provide online joining details or a physical venue.",
  },
  {
    q: "What happens when a ticket category fills up?",
    a: "Registrations for that category stop automatically. Attendees can choose another available category if the event is still open and has capacity remaining.",
  },
  {
    q: "Do guests get proof they registered?",
    a: "Attendees receive a confirmation page with a unique registration code and a QR code, can download a PDF ticket, and receive a confirmation email.",
  },
  {
    q: "Can I unpublish or cancel an event?",
    a: "Yes. Organizers can unpublish an event, close registrations, or cancel the event from their dashboard.",
  },
];

function Mark({ className = "size-8" }: { className?: string }) {
  return (
    <span className={`grid place-items-center rounded-full bg-[#3ddc84] text-[#07140c] ${className}`}>
      <svg viewBox="0 0 24 24" className="size-[55%]" fill="none" aria-hidden>
        <path d="M7 7.5h10M7 12h10M7 16.5h6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="4" y="4" width="16" height="16" rx="4" stroke="currentColor" strokeWidth="2" />
      </svg>
    </span>
  );
}

export default function Home() {
  return (
    <div className="text-white">
      <div className="relative min-h-svh">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-80 bg-[radial-gradient(ellipse_at_center,rgba(18,150,78,0.45),transparent_68%)]" />

        <header className="absolute inset-x-0 top-0 z-20">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 md:px-8">
            <Link href="/" className="flex items-center gap-2.5 text-[1.05rem] font-semibold tracking-tight">
              <Mark />
              <span>gather</span>
            </Link>
            <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 text-sm font-medium text-white/80 md:flex">
              {nav.map((item) => (
                <a key={item.href} href={item.href} className="transition-colors hover:text-white">
                  {item.label}
                </a>
              ))}
            </nav>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3ddc84] px-4 py-2.5 text-sm font-semibold text-[#07140c] shadow-[0_8px_24px_rgba(61,220,132,0.28)] transition hover:brightness-110"
            >
              Create an event <ArrowRight className="size-4" />
            </Link>
          </div>
          <nav className="flex justify-center gap-6 pb-2 text-sm text-white/75 md:hidden">
            {nav.map((item) => (
              <a key={item.href} href={item.href} className="hover:text-white">
                {item.label}
              </a>
            ))}
          </nav>
        </header>

        <section className="relative z-10 mx-auto flex min-h-svh max-w-4xl flex-col items-center justify-center px-5 pb-24 pt-28 text-center">
          <p className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-sm text-white/90 backdrop-blur-xl">
            <span className="size-2 rounded-full bg-[#3ddc84] shadow-[0_0_10px_#3ddc84]" />
            Built for event organizers
          </p>
          <h1 className="text-[2.7rem] font-semibold leading-[0.98] tracking-[-0.045em] text-white sm:text-6xl md:text-7xl">
            Create. Connect.
            <br />
            <span className="text-[#3ddc84]">Bring people together.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
            Create beautiful event pages, customize registration forms, manage tickets, and track
            participants — all from one seamless event management platform.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3ddc84] px-5 py-3 text-sm font-semibold text-[#07140c] shadow-[0_10px_30px_rgba(61,220,132,0.28)] transition hover:brightness-110"
            >
              Create an event <ArrowRight className="size-4" />
            </Link>
            <a
              href="#features"
              className="glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Sparkles className="size-4 text-[#3ddc84]" /> Explore features
            </a>
          </div>
        </section>
      </div>

      <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24 md:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-[#3ddc84]">Features</p>
          <h2 className="mt-3 text-4xl font-semibold text-white md:text-5xl">Everything you need to host better events.</h2>
          <p className="mt-4 text-white/65">
            From creating your first event to managing every registration, Gather brings the essential tools together in one place.
          </p>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <article key={f.title} className="glass rounded-3xl p-6">
              <div className="mb-5 size-2.5 rounded-full bg-[#3ddc84] shadow-[0_0_12px_#3ddc84]" />
              <h3 className="text-lg font-semibold text-white">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">{f.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-8 md:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-[#3ddc84]">How it works</p>
          <h2 className="mt-3 text-4xl font-semibold md:text-5xl">From idea to event in three steps.</h2>
        </div>
        <ol className="mt-12 grid gap-4 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="glass rounded-3xl p-6">
              <p className="text-sm font-semibold text-[#3ddc84]">{s.n}</p>
              <h3 className="mt-3 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 md:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#3ddc84]">Sample events</p>
            <h2 className="mt-2 text-3xl font-semibold md:text-4xl">Every gathering starts with an idea.</h2>
          </div>
          <p className="max-w-sm text-sm text-white/55">Explore example events you could create with Gather. These are illustrative listings, not live events.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {events.map((e) => (
            <article key={e.name} className="glass flex flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#3ddc84]">{e.tag}</p>
                <h3 className="mt-1 text-xl font-semibold">{e.name}</h3>
                <p className="mt-1 text-sm text-white/60">{e.when} · {e.where}</p>
              </div>
              <p className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-white/80">{e.seats}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-5 pb-24 md:px-8">
        <h2 className="text-center text-4xl font-semibold md:text-5xl">Frequently asked questions</h2>
        <div className="mt-10 space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="glass group rounded-2xl px-5 py-4">
              <summary className="cursor-pointer list-none font-medium text-white [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-4">
                  {f.q}
                  <span className="text-white/40 transition group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="pt-3 text-sm leading-relaxed text-white/65">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="px-5 pb-20">
        <div className="glass relative mx-auto max-w-4xl overflow-hidden rounded-[32px] px-6 py-16 text-center">
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-[radial-gradient(ellipse_at_center,rgba(61,220,132,0.28),transparent_70%)]" />
          <h2 className="relative text-4xl font-semibold md:text-5xl">Ready to bring people together?</h2>
          <p className="relative mx-auto mt-4 max-w-lg text-white/65">
            Create your organization, publish your first event, and make registration simple for everyone.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3ddc84] px-5 py-3 text-sm font-semibold text-[#07140c] transition hover:brightness-110"
            >
              Create an event <ArrowRight className="size-4" />
            </Link>
            <Link href="/login" className="inline-flex items-center rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white hover:bg-white/5">
              Log in
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-5 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-sm text-white/50">
          <Link href="/" className="flex items-center gap-2 font-semibold text-white">
            <Mark className="size-6" /> gather
          </Link>
          <div className="flex gap-5">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#how" className="hover:text-white">How It Works</a>
            <a href="#faq" className="hover:text-white">FAQ</a>
            <Link href="/login" className="hover:text-white">Log in</Link>
          </div>
        </div>
      </footer>

      <details className="group fixed bottom-5 right-5 z-40">
        <summary className="glass grid size-12 cursor-pointer list-none place-items-center rounded-full text-white [&::-webkit-details-marker]:hidden">
          <MessageCircle className="size-5" />
          <span className="sr-only">Open help</span>
        </summary>
        <div className="glass absolute bottom-16 right-0 w-72 rounded-2xl p-4 text-left">
          <p className="font-semibold">Questions about hosting?</p>
          <p className="mt-1 text-sm leading-relaxed text-white/65">
            Get started with event creation, custom registration forms, and participant management. Create an organization or explore our FAQs.
          </p>
          <div className="mt-3 flex gap-3 text-sm font-medium">
            <Link href="/signup" className="text-[#3ddc84]">Create an event</Link>
            <a href="#faq" className="text-white/70">FAQ</a>
          </div>
        </div>
      </details>
    </div>
  );
}
