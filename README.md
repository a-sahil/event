# Event Management & Registration Platform

Organizations sign up, create events, build a public landing page without code, design a custom registration form, set ticket categories with capacity limits, publish a readable public link, and manage participants from a dashboard. All registrations are free.

Built for the Addon Shareware Private Limited hiring assignment.


## Test credentials

| Role | Email | Password | Login URL |
|---|---|---|---|
| Organization | TODO_ORG_EMAIL | TODO_ORG_PASSWORD | `/login` |
| Platform admin | TODO_ADMIN_EMAIL | TODO_ADMIN_PASSWORD | `/admin/login` |

A demo event is already published on the organization account. These are throwaway credentials for review only.

## Tech stack and why

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | One codebase for UI and API. Server-rendered public pages at `/event/<slug>`. |
| Database | PostgreSQL | The data is relational (organization → events → tickets → registrations), and transactions with row locks make seat limits race-safe. JSONB holds the flexible parts: landing page config and submitted answers. |
| ORM | Prisma | Typed queries, migrations, and a schema file that doubles as documentation. |
| Validation | Zod | One schema definition runs on both client and server. The registration schema is built at runtime from the saved form fields. |
| Auth | bcrypt + signed JWT (`jose`) in an HttpOnly cookie | Small enough to explain fully. Roles and account status are re-checked in the database on every protected request. |
| UI | Tailwind CSS + shadcn/ui | Fast, consistent, responsive. |
| Images | Cloudinary | Serverless hosts have no persistent disk. |
| Email | Nodemailer over SMTP | Works with any provider by changing env values. |
| Tickets | `pdf-lib` + `qrcode` | Pure-JS PDF generation that works on serverless hosts. |
| Hosting | Vercel | Free tiers. |

## Features

### Completed (core, modules 1-9)
1. **Organization auth:** sign-up (name, email, phone, password, logo, description), login, logout. Passwords hashed with bcrypt (cost 12). Each organization can only read and change its own data, enforced on the server.
2. **Dashboard:** total, active, and past/upcoming events; total registrations; recent registrations; quick "Create event".
3. **Event creation:** multi-step form (details → media → review) with banner, logo, slug generation, and edit.
4. **Landing page builder:** two templates, theme colors and fonts, hero text and image, seven sections (About, Schedule, Speakers, Sponsors, Venue, FAQs, Contact), add/remove/reorder with up/down buttons, image uploads, live preview and saved-page preview.
5. **Dynamic form builder:** nine field types, required/optional, custom options, validation rules, quick-add presets, live preview. The form appears on the public page automatically.
6. **Tickets and capacity:** multiple categories with quantities, event-wide maximum, registration start/end dates, remaining seats on the public page, automatic closing when seats run out or the end date passes.
7. **Publishing:** unique readable URL, publish / unpublish / close and reopen registrations / cancel / delete.
8. **Participant registration:** every answer saved, unique registration ID (`REG-XXXX-XXXX`), ticket category stored, confirmation page, confirmation email.
9. **Event management:** per-event stats, registrations per category, participant table with search (name, email, phone, ID), ticket and date filters, detail view, CSV export.

### Completed (bonus)
- Admin panel: separate login, all organizations and events, platform totals, activate/deactivate organizations, take down events.
- Downloadable PDF ticket with QR code (also attached to the confirmation email).
- Two landing page templates.
- Multiple event images and a promotional video link.
- Custom validation rules (min/max length, number range).

### Skipped
- Drag-and-drop reordering (up/down buttons are used instead).
- Registrations-over-time chart.
- File-upload form field.
- Automated tests.

## Run locally

Requirements: Node 20+, a PostgreSQL database (a free Neon project works), a Cloudinary account, and an SMTP inbox (Mailtrap sandbox is easiest).

```bash
git clone REPO_URL
cd event-platform
npm install
cp .env.example .env        # then fill in the values
npx prisma migrate dev      # creates the tables
npm run dev                 # http://localhost:3000
```

Create the admin account:

```bash
# macOS / Linux / Git Bash
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='a-long-demo-password' npx tsx prisma/create-admin.ts
```

### Environment variables (`.env.example`)

```
# Database - PostgreSQL
DATABASE_URL="postgresql://username:password@localhost:5432/event_platform"

# Authentication
AUTH_SECRET="your-auth-secret"


# Cloudinary - Media Storage
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
CLOUDINARY_URL="cloudinary://your-api-key:your-api-secret@your-cloud-name"

# Application
APP_URL="http://localhost:3000"

# Email Configuration - Gmail SMTP
EMAIL_FROM="Gather <your-email@gmail.com>"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-gmail-app-password"
```

## Database schema

```mermaid
erDiagram
  Organization ||--o{ Event : owns
  Event ||--o{ FormField : has
  Event ||--o{ TicketCategory : has
  Event ||--o{ Registration : receives
  TicketCategory ||--o{ Registration : "chosen in"

  Organization {
    string id PK
    string email UK
    string passwordHash
    enum role "ORG or ADMIN"
    boolean isActive
  }
  Event {
    string id PK
    string orgId FK
    string slug UK
    enum status "DRAFT PUBLISHED UNPUBLISHED CANCELLED"
    boolean registrationClosed
    boolean isTakenDown
    int maxRegistrations
    datetime regStartsAt
    datetime regEndsAt
    json pageConfig
  }
  FormField {
    string id PK
    string eventId FK
    enum type
    boolean required
    json options
    json validation
    int position
    string systemKey "name, email or phone"
  }
  TicketCategory {
    string id PK
    string eventId FK
    string name
    int quantity
  }
  Registration {
    string id PK
    string code UK
    string eventId FK
    string ticketCategoryId FK
    string name
    string email
    json answers "keyed by field id"
  }
```

Design notes:
- **`pageConfig` (JSON):** template, theme, and an ordered array of sections. It is always loaded and saved as a unit, and reordering is an array swap. It is validated with a Zod discriminated union on save and again on render.
- **`FormField` is a real table** because fields need ordering, per-event constraints, and independent validation rules.
- **`Registration.answers` is JSON keyed by field id**, so renaming a field label never breaks stored data. `name`, `email`, and `phone` are also copied into columns (via `FormField.systemKey`) so search, duplicate checks, and email sending stay fast.
- **Seat limits** are checked inside a transaction that locks the event row (`SELECT ... FOR UPDATE`), so concurrent registrations cannot oversell the last seat.

## Security and data handling

- bcrypt password hashing; HttpOnly, SameSite cookie; identical error messages for unknown email and wrong password.
- Server-side ownership checks on every organization API route and page. `orgId` always comes from the session, never from the request body. Other organizations' resources return 404.
- Admin and organization roles are separated in both directions. The role and active status are re-read from the database on every protected request.
- Zod validation on every request body. Unknown keys are stripped, so answers for fields that do not exist are never stored.
- Image URLs are accepted only from the project's Cloudinary account. Links in page content must be `https`.
- No `dangerouslySetInnerHTML`; visitor input in emails is HTML-escaped.
- CSV export neutralises cells that start with `=`, `+`, `-`, or `@` to prevent spreadsheet formula injection.
- Secrets live in `.env` (git-ignored); `.env.example` is committed.

## Assumptions
 
- **Active event:** published, not taken down, and dated today or later.
- **Slugs** are generated once from the event name and never change, so shared links keep working. Duplicates get a short random suffix.
- **Seat limits** apply at two levels: each category's quantity and the optional event-wide maximum. The smaller one wins.
- A category or form field that already has registrations cannot be deleted, and its quantity or type cannot be reduced below existing data.
- **One registration per email per event.**
- Every event always has **Full name** and **Email** fields (they can be relabelled and reordered, not removed).
- An event needs at least one ticket category and a saved form before it can be published.
- Cancelled events remain viewable at their link with a notice, but accept no registrations and issue no tickets.
- **Online events:** the meeting link is never shown on the public page. It appears only in the confirmation email and on the confirmation page.
- Event dates are plain calendar dates; displayed registration times and date filters use **UTC**.
- The registration email is sent after the registration is saved. If sending fails, the registration still succeeds and the error is logged.
- Admin accounts are created by script only. Deactivating an organization locks it out immediately and hides its public events; takedowns are reversible only by an admin.

## Project structure

```
src/app/
  (auth)/login, signup        organization auth pages
  dashboard/...               organization dashboard, event pages and builders
  event/[slug]/...            public page and confirmation page
  admin/...                   admin login and panel
  api/...                     route handlers (auth, events, public, admin, upload)
src/lib/                      auth, session, capacity rules, validators, form and page schemas, email, ticket, csv
src/components/               UI, builders, shared page renderer
prisma/                       schema, migrations, create-admin script
```
