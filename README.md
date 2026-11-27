# Ticket Booking API

**BED411 Backend хөгжүүлэлт — Бие даалт: бүтэн backend API**

|            |                                                                      |
| ---------- | -------------------------------------------------------------------- |
| Оюутан     | Амармөрөн, IO Institute (UFE)                                        |
| Оюутны код | `<STUDENT_CODE>` (сүүлийн орон **3**)                                |
| Сэдэв      | **Арга хэмжээ** — Venue (A) · Organizer (D) · Event (B) · Ticket (C) |

## Төслийн тухай

Улаанбаатар хотод болох тоглолт, арга хэмжээний тасалбар захиалах системийн REST API.
Байршил (Venue) олон арга хэмжээтэй, зохион байгуулагч (Organizer) олон арга хэмжээтэй,
арга хэмжээ (Event) олон тасалбартай (Ticket). Нийт **4 модель, 3 нэг-олон холбоос**.

Технологи: Node.js · Express 5 · PostgreSQL · Prisma 6 · Swagger UI.

## Шаардлага

- Node.js 22+
- PostgreSQL 16 эсвэл 17 (локал эсвэл Docker)

Docker ашиглах бол:

```bash
docker run --name ticket-pg -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:17
```

## Суулгах, ажиллуулах

```bash
git clone <repo-url> bd
cd bd
npm install
cp .env.example .env          # DATABASE_URL-аа өөрийн PostgreSQL-д тааруулна
npx prisma migrate dev        # хүснэгтүүдийг үүсгэнэ
npm run seed                  # жишээ өгөгдөл: 5 байршил, 6 зохион байгуулагч, 25 арга хэмжээ, 60 тасалбар
npm run dev                   # http://localhost:4000
```

Дараа нь **http://localhost:4000/docs** хаягаар Swagger-ийг нээж, "Try it out" дарж туршина.

| Скрипт                            | Үйлдэл                                                           |
| --------------------------------- | ---------------------------------------------------------------- |
| `npm run dev`                     | nodemon-оор сервер асаана                                        |
| `npm start`                       | энгийн node-оор асаана                                           |
| `npm run seed`                    | өгөгдлийг цэвэрлээд дахин үүсгэнэ (хэдэн ч удаа ажиллуулж болно) |
| `npm run studio`                  | Prisma Studio                                                    |
| `npm run lint` / `npm run format` | ESLint / Prettier                                                |

Postman: `postman_collection.json`-ийг import хийгээд хавтсуудыг дарааллаар нь (Collection Runner) ажиллуулна.
`baseUrl` хувьсагч анхдагчаар `http://localhost:4000`.

> 4000 порт өөр програмд эзлэгдсэн бол `.env` дотор `PORT=4100` гэж өөрчилнө.
> Эзлэгдсэн үед сервер "Сервер асаж чадсангүй: ... EADDRINUSE" гэж хэвлээд зогсоно.

## Endpoint-ууд

| #   | Method | Зам                      | Кодууд           |
| --- | ------ | ------------------------ | ---------------- |
| 1   | GET    | `/venues`                | 200 400          |
| 2   | GET    | `/venues/:id`            | 200 400 404      |
| 3   | POST   | `/venues`                | 201 400 409      |
| 4   | PATCH  | `/venues/:id`            | 200 400 404 409  |
| 5   | DELETE | `/venues/:id`            | 204 404 409      |
| 6   | GET    | `/organizers`            | 200 400          |
| 7   | GET    | `/organizers/:id`        | 200 400 404      |
| 8   | POST   | `/organizers`            | 201 400          |
| 9   | PATCH  | `/organizers/:id`        | 200 400 404      |
| 10  | DELETE | `/organizers/:id`        | 204 404          |
| 11  | GET    | `/events`                | 200 400          |
| 12  | GET    | `/events/:id`            | 200 400 404      |
| 13  | POST   | `/events`                | 201 400          |
| 14  | PATCH  | `/events/:id`            | 200 400 404      |
| 15  | DELETE | `/events/:id`            | 204 404          |
| 16  | GET    | `/venues/:id/events`     | 200 400 404      |
| 17  | GET    | `/organizers/:id/events` | 200 400 404      |
| 18  | GET    | `/events/:id/tickets`    | 200 400 404      |
| 19  | POST   | `/events/:id/tickets`    | 201 400 404 409  |
| 20  | PATCH  | `/tickets/:id`           | 200 400 404      |
| 21  | DELETE | `/tickets/:id`           | 204 404          |
| +1  | GET    | `/tickets`               | 200 400 (нэмэлт) |

`GET /health` → `{ "status": "ok" }`.

### `GET /events` шүүлтүүр

`q`, `venueId`, `organizerId`, `hasOrganizer`, `minYear`, `maxYear`, `isOpen`, `isFeatured`, `date` (YYYY-MM-DD),
`minQuantity` (бонус), `sort` (`title, year, durationMin, createdAt, startsAt`), `order` (`asc/desc`), `page`, `limit` (1–50).
Бүгдийг хослуулж болно. **Буруу утга ирвэл чимээгүй алгасахгүй, 400 буцаана** (`field` = параметрийн нэр).

Жагсаалтын хариу бүр:

```json
{ "data": [], "meta": { "page": 1, "limit": 10, "total": 25, "pages": 3 } }
```

`findMany` болон `count` хоёрыг **нэг ижил `where`**-тэй `prisma.$transaction`-д ажиллуулдаг. Тиймээс `total` нь
шүүлтүүрийн дараах тоо бөгөөд `pages` зөв гарна.

## Устгах дүрмүүд (onDelete)

| Холбоос           | Дүрэм        | Юу болох вэ                                                                      | Яагаад                                                                                                                     |
| ----------------- | ------------ | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Venue → Event     | **Restrict** | Арга хэмжээтэй байршлыг устгах гэвэл **409**                                     | Байршил устчихвал арга хэмжээ хаана болохыг мэдэхгүй болно. Эхлээд арга хэмжээг нь өөр газар шилжүүлэх эсвэл устгах ёстой. |
| Organizer → Event | **SetNull**  | Зохион байгуулагч устна, арга хэмжээнүүд нь `organizerId = null` болж **үлдэнэ** | Зохион байгуулагч байхгүй болсон ч тоглолт, зарагдсан тасалбар хүчинтэй хэвээр. Зохион байгуулагч заавал биш талбар.       |
| Event → Ticket    | **Cascade**  | Арга хэмжээ устахад түүний **бүх тасалбар хамт устна**                           | Арга хэмжээгүй тасалбар утгагүй, "өнчин" мөр үлдэхгүй.                                                                     |

Тэмдэглэл: PostgreSQL дээр `Restrict` зөрчигдөхөд `23001` код ирдэг ба Prisma 6 үүнийг `P2003` болгодоггүй.
Тиймээс `errorHandler.js` хоёуланг нь 409 болгоно. `P2003` нь DELETE дээр 409 (холбоотой бичлэг байна),
POST/PATCH дээр **400** (илгээсэн `venueId`/`organizerId`-тай бичлэг байхгүй, өөрөөр хэлбэл клиентийн өгөгдөл буруу).

## Валидаци

- `src/utils/rules.js` — модель бүрийн дүрэм өгөгдөл хэлбэрээр (төрөл, required, nullable, min/max, enum, формат).
- `src/middleware/validate.js` — `validate(rules)` POST дээр бүх required талбарыг шаардана;
  `validate(rules, { partial: true })` PATCH дээр зөвхөн илгээсэн талбарыг шалгана, хоосон `{}` → 400.
- Мэдэгдэхгүй талбар (`id`, `createdAt`, `unitPrice` …) → 400. Төрлийг хатуу шалгана: `"5"` нь бүхэл тоо биш, `"   "` нь хоосон текст.
- Тасалбар үүсгэх (`ticketCreateRules`) болон засах (`ticketUpdateRules`) дүрэм тусдаа: `buyerName`, `tier` засагдахгүй.
- `unitPrice`-ийг **сервер тооцно** (`src/utils/pricing.js`): `round(үнэ × (100 − хөнгөлөлт%) / 100)`.
  Клиент үнийг өөрөө явуулбал хуурч болох тул body-оос хэзээ ч авахгүй.

## Нэмэлт талбар, нэмэлт endpoint (frontend дизайны төлөө)

Frontend нь Figma дизайныг бүрэн хэрэгжүүлдэг тул дараах зүйлс нэмэгдсэн. Бүгд валидацитай.

- **Event:** `isFeatured` (нүүр хуудасны онцлох тоглолт), `startsAt` (огноо, цаг), `imageUrl`, `specialGuests`
  ("Special Artist"), `discountPercent` (0–90, "20%" тэмдэг), VIP / Regular / Задгай гэсэн 3 төрлийн үнэ, багтаамж.
- **Ticket:** `tier` (VIP/REGULAR/STANDING), `unitPrice`, `status` (PAID → REFUND_REQUESTED → REFUNDED / REFUND_REJECTED),
  `refundBank`, `refundAccount` (цуцлах хүсэлтийн цонх), `buyerEmail`, `buyerPhone`.
- **`GET /events/:id`** нь `stats { sold, revenue, avgQuantity }` буцаана (бонус: `avgQuantity`). Админ хүснэгтийн "Нийт ашиг"-т хэрэглэнэ.
- **`GET /events`** мөр бүрт `sold { VIP, REGULAR, STANDING, total }` — хуудасны бүх арга хэмжээний тасалбарыг **нэг query**-ээр авч JS-ээр нэгтгэнэ.
- **`GET /tickets`** (нэмэлт endpoint) — хэрэглэгчийн захиалгын түүх (`?buyerEmail=`) болон админы буцаалтын хүсэлтийн хуудас (`?status=REFUND_REQUESTED`).
- **Бонус:** `GET /events?minQuantity=4` — `prisma.ticket.groupBy` + `having _avg` ашиглан дундаж тоо ширхэгээр шүүнэ.

## Мэдэгдэж буй хязгаарлалт

- API-д нэвтрэлт (auth) байхгүй. Frontend-ийн нэвтрэлт нь зөвхөн демо.
- Төлбөр frontend дээр загварчилсан (жинхэнэ төлбөр байхгүй).
- Нэг захиалга = нэг төрлийн (tier) тасалбар, 1–5 ширхэг. Нэг хүн нэг арга хэмжээнд нэг л захиалга (`@@unique([eventId, buyerName])`).
- Зураг нь URL (файл upload байхгүй).
- Үлдэгдэл шалгах ба тасалбар үүсгэх хооронд transaction lock байхгүй тул маш олон зэрэг хүсэлтэд хэтрэх магадлалтай (хичээлийн төсөлд хангалттай).
- `startsAt`-ийн он, `date` шүүлтүүрийн өдрийг серверийн цагийн бүсээр (Улаанбаатар) тооцно.

## Кодын бүтэц

```
prisma/schema.prisma        4 модель, 3 холбоос, onDelete дүрмүүд
prisma/migrations/          Prisma migration-ууд
prisma/seed.js              Дахин ажиллуулж болох жишээ өгөгдөл (5/6/25/60)
src/app.js                  Express app: cors, json, logger, routes, /health, /docs, notFound, errorHandler, listen
src/db.js                   Ганц PrismaClient
src/routes/                 Зөвхөн зам → middleware → controller холболт
src/controllers/            Бүх Prisma дуудлага энд (бизнес логик)
src/middleware/logger.js    "METHOD URL STATUS 12ms" хэвлэнэ
src/middleware/validate.js  Body-г rules.js-ийн дагуу шалгана (POST / PATCH partial)
src/middleware/validateId.js  :id → эерэг бүхэл тоо, үгүй бол 400
src/middleware/notFound.js  404 "Хаяг олдсонгүй"
src/middleware/errorHandler.js  HttpError, JSON алдаа, Prisma кодуудыг HTTP статус руу хөрвүүлэх цорын ганц газар
src/utils/HttpError.js      status, message, field-тэй алдааны класс
src/utils/rules.js          Модель бүрийн валидацийн дүрэм (өгөгдөл)
src/utils/query.js          Query параметр шалгах (int, bool, enum, string, date) → буруу бол 400
src/utils/pagination.js     page/limit унших, meta үүсгэх
src/utils/pricing.js        Tier үнэ, багтаамж, хөнгөлөлт, sold/stats тооцоо
openapi.yaml                Swagger баримт (/docs)
postman_collection.json     59 хүсэлт, 30 алдааны тохиолдол
```

### Шинэ шүүлтүүр нэмэх жишээ (`?minDuration=60`)

`src/controllers/events.controller.js`-ийн `listEvents` дотор:

```js
const minDuration = parseIntParam(query, 'minDuration', { min: 1, max: 1440 });
if (minDuration !== undefined) where.durationMin = { gte: minDuration };
```
