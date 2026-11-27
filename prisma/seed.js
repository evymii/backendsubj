import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { unitPrice } from '../src/utils/pricing.js';

const prisma = new PrismaClient();

const venues = [
  { name: 'Steppe Arena', address: 'Хан-Уул дүүрэг, Стадион Оргил' },
  { name: 'UG Arena', address: 'Хан-Уул дүүрэг, 15-р хороо' },
  { name: 'Улсын Филармони', address: 'Сүхбаатар дүүрэг, Чингисийн талбай' },
  { name: 'Буянт-Ухаа спорт ордон', address: 'Хан-Уул дүүрэг, Буянт-Ухаа' },
  { name: 'Төв цэнгэлдэх хүрээлэн', address: 'Хан-Уул дүүрэг, Үндэсний цэнгэлдэх' },
];

// foundedYear-ийг баттай мэдэх үед л бөглөв, бусад нь null
const organizers = [
  { name: 'Хурд', foundedYear: null },
  { name: 'Davaidasha', foundedYear: null },
  { name: 'Ариунаа', foundedYear: null },
  { name: 'The HU', foundedYear: 2016 },
  { name: 'Altan Urag', foundedYear: 2002 },
  { name: 'Magnolian', foundedYear: null },
];

// [title, venueIndex, organizerIndex|null, startsAt, isOpen, isFeatured, discount, image]
const eventRows = [
  ['Хурд — 35 жилийн ойн тоглолт', 0, 0, '2026-12-05T19:00:00+08:00', true, true, 20, 'event-01'],
  ['Davaidasha Live in UB', 1, 1, '2026-12-08T20:00:00+08:00', true, false, 0, 'event-02'],
  ['Ариунаа — Өвлийн үдэш', 2, 2, '2026-12-10T19:00:00+08:00', true, true, 0, 'event-03'],
  ['The HU — Rumble of Thunder', 4, 3, '2026-12-12T19:30:00+08:00', true, true, 20, 'event-04'],
  ['Altan Urag — Хүннү', 3, 4, '2026-12-14T19:00:00+08:00', true, false, 0, 'event-05'],
  ['Magnolian Acoustic Night', 2, 5, '2026-12-15T20:00:00+08:00', true, false, 20, 'event-06'],
  ['Шинэ жилийн гала тоглолт', 0, null, '2026-12-19T18:00:00+08:00', true, true, 0, 'event-07'],
  ['Хурд — Rock Night', 1, 0, '2026-12-20T20:00:00+08:00', true, false, 0, 'event-08'],
  ['Davaidasha & Friends', 3, 1, '2026-12-22T19:00:00+08:00', true, false, 20, 'event-09'],
  ['Ариунаа — Хайрын дуунууд', 2, 2, '2026-12-24T19:00:00+08:00', true, false, 0, 'event-10'],
  ['The HU — Unplugged', 1, 3, '2026-12-26T20:00:00+08:00', true, false, 0, 'event-01'],
  ['Altan Urag Winter Fest', 4, 4, '2026-12-27T18:00:00+08:00', true, false, 20, 'event-02'],
  ['Magnolian — Year End Show', 0, 5, '2026-12-28T20:00:00+08:00', false, false, 0, 'event-03'],
  ['Шинэ жилийн DJ үдэшлэг', 1, null, '2026-12-31T22:00:00+08:00', true, false, 0, 'event-04'],
  ['Хурд — Acoustic', 2, 0, '2026-11-20T19:00:00+08:00', false, false, 0, 'event-05'],
  ['Davaidasha — Summer Tour', 4, 1, '2026-07-11T20:00:00+08:00', false, false, 0, 'event-06'],
  ['Наадмын баярын концерт', 4, null, '2026-07-10T18:00:00+08:00', false, false, 0, 'event-07'],
  ['Ариунаа — Хаврын тоглолт', 2, 2, '2026-03-08T19:00:00+08:00', false, false, 20, 'event-08'],
  ['The HU — Homecoming', 0, 3, '2025-09-20T19:30:00+08:00', false, false, 0, 'event-09'],
  ['Altan Urag — 2025 Tour', 3, 4, '2025-06-14T19:00:00+08:00', false, false, 0, 'event-10'],
  ['Magnolian Live 2025', 1, 5, '2025-04-18T20:00:00+08:00', false, false, 0, 'event-01'],
  ['Хурд — Хуучин дуунууд', 3, 0, '2025-02-14T19:00:00+08:00', false, false, 0, 'event-02'],
  ['Davaidasha — 2024 Tour', 1, 1, '2024-12-21T20:00:00+08:00', false, false, 0, 'event-03'],
  ['Ариунаа — 2024 Гала', 2, 2, '2024-10-05T19:00:00+08:00', false, false, 0, 'event-04'],
  ['The HU — Gereg Night', 0, 3, '2024-08-17T19:30:00+08:00', false, false, 0, 'event-05'],
];

const buyers = [
  'И.Алтангэрэл',
  'Ч.Суранхорлоо',
  'Б.Батбаяр',
  'Г.Номин',
  'Д.Мөнх-Эрдэнэ',
  'Э.Оюунчимэг',
  'С.Тэмүүжин',
  'Н.Ананд',
  'О.Хулан',
  'Т.Билгүүн',
  'Ж.Анужин',
  'П.Энхжин',
  'Л.Сарнай',
  'М.Төгөлдөр',
  'Х.Мишээл',
];

const DEMO = {
  buyerName: 'Д.Тэмүүлэн',
  buyerEmail: 'demo@ticketbooking.mn',
  buyerPhone: '99112233',
};
const BANKS = ['Хаан банк', 'Голомт банк', 'ХХБ', 'Төрийн банк'];
const TIER_ORDER = ['VIP', 'REGULAR', 'STANDING'];

function transliterate(name) {
  // имэйлд ашиглах энгийн латин хэлбэр (жишээ өгөгдөлд хангалттай)
  const map = {
    а: 'a',
    б: 'b',
    в: 'v',
    г: 'g',
    д: 'd',
    е: 'e',
    ё: 'yo',
    ж: 'j',
    з: 'z',
    и: 'i',
    й: 'i',
    к: 'k',
    л: 'l',
    м: 'm',
    н: 'n',
    о: 'o',
    ө: 'u',
    п: 'p',
    р: 'r',
    с: 's',
    т: 't',
    у: 'u',
    ү: 'u',
    ф: 'f',
    х: 'kh',
    ц: 'ts',
    ч: 'ch',
    ш: 'sh',
    щ: 'sh',
    ъ: '',
    ы: 'y',
    ь: '',
    э: 'e',
    ю: 'yu',
    я: 'ya',
  };
  return name
    .toLowerCase()
    .split('')
    .map((ch) => (map[ch] !== undefined ? map[ch] : /[a-z0-9]/.test(ch) ? ch : ''))
    .join('');
}

async function main() {
  // Дахин ажиллуулж болохуйц: эхлээд хүүхэд → эцэг дарааллаар устгана
  await prisma.ticket.deleteMany();
  await prisma.event.deleteMany();
  await prisma.organizer.deleteMany();
  await prisma.venue.deleteMany();
  // id-г 1-ээс дахин эхлүүлнэ (жишээ нь /events/1 үргэлж байна)
  for (const table of ['Ticket', 'Event', 'Organizer', 'Venue']) {
    await prisma.$executeRawUnsafe(`ALTER SEQUENCE "${table}_id_seq" RESTART WITH 1`);
  }

  const createdVenues = [];
  for (const v of venues) createdVenues.push(await prisma.venue.create({ data: v }));

  const createdOrganizers = [];
  for (const o of organizers) createdOrganizers.push(await prisma.organizer.create({ data: o }));

  const events = [];
  for (let i = 0; i < eventRows.length; i++) {
    const [title, vIdx, oIdx, startsAt, isOpen, isFeatured, discount, image] = eventRows[i];
    const date = new Date(startsAt);
    const base = 89000 + (i % 5) * 10000;
    const event = await prisma.event.create({
      data: {
        title,
        year: date.getFullYear(),
        durationMin: 120 + (i % 4) * 30,
        description: `${title} — Улаанбаатар хотод болох онцгой тоглолт. Шилдэг дуу, гэрэлтүүлэг, тайзны шоутай үдэш.`,
        isOpen,
        isFeatured,
        startsAt: date,
        imageUrl: `/images/events/${image}.jpg`,
        specialGuests: i % 3 === 0 ? 'Bold, Uka, Kiki' : i % 3 === 1 ? 'Rokit Bay' : null,
        discountPercent: discount,
        vipPrice: base + 70000,
        vipCapacity: 30 + (i % 3) * 20,
        regularPrice: base + 40000,
        regularCapacity: 150 + (i % 4) * 50,
        standingPrice: base,
        standingCapacity: 300 + (i % 3) * 100,
        venueId: createdVenues[vIdx].id,
        organizerId: oIdx === null ? null : createdOrganizers[oIdx].id,
      },
    });
    events.push(event);
  }

  // 60 тасалбар: демо хэрэглэгчид 10, бусад 50
  const tickets = [];
  for (let i = 0; i < 10; i++) {
    const event = events[i * 2];
    tickets.push({ event, ...DEMO, tier: TIER_ORDER[i % 3], quantity: (i % 4) + 1 });
  }
  // 25 арга хэмжээ × 2 худалдан авагч = 50
  let n = 0;
  for (let e = 0; e < events.length; e++) {
    for (let k = 0; k < 2; k++) {
      const buyerName = buyers[(e + k * 7) % buyers.length];
      tickets.push({
        event: events[e],
        buyerName,
        buyerEmail: `${transliterate(buyerName)}@mail.mn`,
        buyerPhone: `8800${String(1000 + n).slice(-4)}`,
        tier: TIER_ORDER[(e + k) % 3],
        quantity: ((e + k) % 5) + 1,
      });
      n++;
    }
  }
  for (let i = 0; i < tickets.length; i++) {
    const t = tickets[i];
    // ~6 буцаалтын хүсэлт (2 нь демо хэрэглэгчийнх)
    const refund = i % 10 === 3;
    await prisma.ticket.create({
      data: {
        quantity: t.quantity,
        note: i % 6 === 0 ? 'Урд эгнээнд суумаар байна' : null,
        buyerName: t.buyerName,
        buyerEmail: t.buyerEmail,
        buyerPhone: t.buyerPhone,
        tier: t.tier,
        unitPrice: unitPrice(t.event, t.tier),
        status: refund ? 'REFUND_REQUESTED' : 'PAID',
        refundBank: refund ? BANKS[i % BANKS.length] : null,
        refundAccount: refund ? `50${String(10000000 + i * 1234567).slice(0, 8)}` : null,
        eventId: t.event.id,
      },
    });
  }

  const counts = await Promise.all([
    prisma.venue.count(),
    prisma.organizer.count(),
    prisma.event.count(),
    prisma.ticket.count(),
  ]);
  console.log(`Seed дууслаа: ${counts.join(' / ')} (venue / organizer / event / ticket)`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
