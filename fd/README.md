# Ticket Booking — Frontend (fd)

Next.js frontend for the **Ticket Booking** project (BED411 бие даалт, topic: Арга хэмжээ).
It shows the REST API from the separate `bd/` repository being used end to end: a small
customer shop and an admin panel. **The graded part is the API (`bd/`).**

> ⚠️ **Demo admin login.** There are no real accounts. The admin login is one account from
> environment variables, kept in an httpOnly cookie. The shop needs no login: booking a ticket
> only asks for a name, a quantity (1–5) and an optional note.

## Stack

Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · shadcn/ui (Radix) · lucide-react ·
react-hook-form + zod · sonner.

## Run

Requires the API from `bd/` running (default `http://localhost:8100`) with seeded data.

```bash
cd fd
npm install
cp .env.example .env.local   # adjust NEXT_PUBLIC_API_URL if the API runs elsewhere
npm run dev                  # http://localhost:3000
```

| Variable                        | Purpose                                                           |
| ------------------------------- | ----------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`           | Base URL of the `bd/` API                                         |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Demo admin login (default `admin@ticketbooking.mn` / `admin1234`) |

The API's `CORS_ORIGIN` must be `http://localhost:3000` (the default in `bd/.env.example`).

## Screens

| Route                        | What it does                                                        | API                                                    |
| ---------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------ |
| `/`                          | Event list: search, venue, organizer, years, "Зарагдаж буй", sort   | `GET /venues`, `GET /organizers`, `GET /events`        |
| `/events/[id]`               | Event detail, stats, booking form                                   | `GET /events/:id`, `POST /events/:id/tickets`          |
| `/admin/login`               | Demo admin login                                                    | `POST /api/admin/session` (Next route handler)         |
| `/admin/events`              | Event table: add / edit / delete (delete removes its tickets)       | `GET/POST/PATCH/DELETE /events`                        |
| `/admin/events/[id]/tickets` | Tickets of one event: sort, edit quantity/note, delete              | `GET /events/:id/tickets`, `PATCH/DELETE /tickets/:id` |
| `/admin/venues`              | Venue CRUD (a venue with events can't be deleted → 409 toast)       | venue endpoints                                        |
| `/admin/organizers`          | Organizer CRUD (deleting keeps the events, organizer becomes empty) | organizer endpoints                                    |

## Structure

```
app/(shop)/        customer site (dark): event list, event detail + booking form
app/admin/         admin login + panel (light)
app/api/admin/     demo admin session route (cookie)
proxy.ts           protects /admin/* (Next 16 name for middleware)
components/        layout, events, admin + shadcn ui/
lib/api/           one function per API endpoint; client.ts throws ApiError {status, message, field}
lib/types.ts       same fields as bd/prisma/schema.prisma
lib/format.ts      dates, "2 цаг 30 мин", event photo by id
```

## Notes

- API errors are shown in Mongolian exactly as the API returns them (toast). When the error has a
  `field`, it is also shown under that form input.
- List and table filters live in the URL query string, so refresh and pagination keep them.
- The API has no image field. Each event shows one of 10 local photos in `public/images/events/`,
  picked by its id (decoration only).
- The design font "GIP" is commercial; Manrope (free, with Cyrillic) is used instead.
