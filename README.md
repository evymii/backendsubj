# Ticket Booking — Frontend (fd)

Next.js frontend for the **Ticket Booking** project (BED411 бие даалт, topic: Арга хэмжээ).
It implements the whole Figma design (customer site, customer auth, admin panel) on top of the
REST API in the separate `bd/` repository. **The graded part is the API (`bd/`).** This app
exists to show the API being used end to end.

> ⚠️ **Demo auth, demo payment.** There are no real accounts and no real payments.
> Customer login/registration is stored in the browser (localStorage); the OTP code is `1234`.
> Admin login is a single account from environment variables, kept in an httpOnly cookie.
> Payment is simulated: confirming "pays" and calls `POST /events/:id/tickets`.

## Stack

Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · shadcn/ui (Radix) · lucide-react · motion ·
react-hook-form + zod · sonner.

## Run

Requires the API from `bd/` running (default `http://localhost:4000`) with seeded data.

```bash
cd fd
npm install
cp .env.example .env.local   # adjust NEXT_PUBLIC_API_URL if the API runs elsewhere
npm run dev                  # http://localhost:3000
```

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the `bd/` API |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Demo admin login (default `admin@ticketbooking.mn` / `admin1234`) |

The API's `CORS_ORIGIN` must be `http://localhost:3000` (the default in `bd/.env.example`).

## Demo accounts

- Customer: `demo@ticketbooking.mn` (any password). It owns 10 seeded orders, so order history is not empty.
  You can also register a new customer; it is saved in this browser only.
- Admin: `/admin/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## Screens

| Route | Figma | API |
|---|---|---|
| `/` | Home 297:6466 | `GET /events?isFeatured=true`, `GET /events?isOpen=true&sort=startsAt` |
| `/events` | List 297:6494 (+ venue, organizer, year, "Зарагдаж буй", sort filters) | `GET /events` with every filter |
| `/search?q=` | 297:7288, 297:7299 | `GET /events?q=` |
| `/events/[id]` | Detail 297:6519 | `GET /events/:id`, `GET /venues/:id/events` |
| `/events/[id]/book` | Cart 297:6593 | `GET /events/:id` (sold vs capacity) |
| `/checkout`, `/checkout/payment`, `/checkout/success` | 297:6765, 297:6816, 297:6836, 297:6859, error 297:6674 | `POST /events/:id/tickets` |
| `/account`, `/account/orders`, `/account/password` | 297:6870, 297:6930, 297:7069, cancel dialog 297:7133 | `GET /tickets?buyerEmail=`, `PATCH /tickets/:id` |
| `/login`, `/register`, `/forgot-password`, `/verify`, `/auth-success` | section 297:6388 | — (demo) |
| `/admin/login` (+ forgot / OTP / new password / success) | 297:7325 … 297:7388 | `POST /api/admin/session` (Next route handler) |
| `/admin/events` | 297:7432, 297:9387 + dialogs 297:7812, 297:7923, 297:7410 | `GET/POST/PATCH/DELETE /events` |
| `/admin/events/[id]/tickets` | new, same table style | `GET /events/:id/tickets`, `DELETE /tickets/:id` |
| `/admin/refunds` | 297:8034 + dialog 297:8023 | `GET /tickets?status=`, `PATCH /tickets/:id` |
| `/admin/venues`, `/admin/organizers` | new, same table/dialog style | venue / organizer endpoints |

## Structure

```
app/(shop)/        customer site (dark): home, events, detail, booking, checkout, account
app/(auth)/        customer auth screens (dark, demo)
app/admin/         admin auth + panel (light)
app/api/admin/     demo admin session route (cookie)
proxy.ts           protects /admin/* (Next 16 name for middleware)
components/        layout, events, booking, account, admin, auth + shadcn ui/
lib/api/           one function per API endpoint; client.ts throws ApiError {status, message, field}
lib/pricing.ts     tier labels/colors + discounted price (mirror of bd/src/utils/pricing.js)
lib/format.ts      89’000₮, 10.31, 2024.11.15, 19:00
lib/session.tsx    demo customer session (localStorage)
lib/booking.tsx    booking draft carried through checkout (localStorage)
```

## Notes

- API errors are shown in Mongolian exactly as the API returns them (toast). When the error has a
  `field`, it is also shown under that form input.
- List and table filters live in the URL query string, so refresh and pagination keep them.
- The design font "GIP" is commercial; Manrope (free, with Cyrillic) is used instead.
- Event photos and the logo were exported from Figma into `public/images/`.
