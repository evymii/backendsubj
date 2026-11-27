import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const venues = [
  'Steppe Arena',
  'UG Arena',
  'Улсын Филармони',
  'Буянт-Ухаа спорт ордон',
  'Төв цэнгэлдэх хүрээлэн',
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

// [title, year, venueIndex, organizerIndex | null, isOpen]
// organizerIndex = null → зохион байгуулагчгүй (яг 3 ширхэг)
const eventRows = [
  ['Хурд — 35 жилийн ойн тоглолт', 2026, 0, 0, true],
  ['Davaidasha Live in UB', 2026, 1, 1, true],
  ['Ариунаа — Өвлийн үдэш', 2026, 2, 2, true],
  ['The HU — Rumble of Thunder', 2026, 4, 3, true],
  ['Altan Urag — Хүннү', 2026, 3, 4, true],
  ['Magnolian Acoustic Night', 2026, 2, 5, true],
  ['Шинэ жилийн гала тоглолт', 2026, 0, null, true],
  ['Хурд — Rock Night', 2026, 1, 0, true],
  ['Davaidasha & Friends', 2026, 3, 1, true],
  ['Ариунаа — Хайрын дуунууд', 2026, 2, 2, true],
  ['The HU — Unplugged', 2026, 1, 3, true],
  ['Altan Urag Winter Fest', 2026, 4, 4, true],
  ['Magnolian — Year End Show', 2026, 0, 5, false],
  ['Шинэ жилийн DJ үдэшлэг', 2026, 1, null, true],
  ['Хурд — Acoustic', 2026, 2, 0, false],
  ['Davaidasha — Summer Tour', 2026, 4, 1, false],
  ['Наадмын баярын концерт', 2026, 4, null, false],
  ['Ариунаа — Хаврын тоглолт', 2026, 2, 2, false],
  ['The HU — Homecoming', 2025, 0, 3, false],
  ['Altan Urag — 2025 Tour', 2025, 3, 4, false],
  ['Magnolian Live 2025', 2025, 1, 5, false],
  ['Хурд — Хуучин дуунууд', 2025, 3, 0, false],
  ['Davaidasha — 2024 Tour', 2024, 1, 1, false],
  ['Ариунаа — 2024 Гала', 2024, 2, 2, false],
  ['The HU — Gereg Night', 2024, 0, 3, false],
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
];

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
  for (const name of venues) {
    createdVenues.push(await prisma.venue.create({ data: { name } }));
  }

  const createdOrganizers = [];
  for (const o of organizers) {
    createdOrganizers.push(await prisma.organizer.create({ data: o }));
  }

  const events = [];
  for (let i = 0; i < eventRows.length; i++) {
    const [title, year, vIdx, oIdx, isOpen] = eventRows[i];
    const event = await prisma.event.create({
      data: {
        title,
        year,
        durationMin: 90 + (i % 4) * 30,
        description: `${title} — Улаанбаатар хотод болох тоглолт.`,
        isOpen,
        venueId: createdVenues[vIdx].id,
        organizerId: oIdx === null ? null : createdOrganizers[oIdx].id,
      },
    });
    events.push(event);
  }

  // 60 тасалбар: эхний 10 арга хэмжээнд 3-аад, бусад 15-д 2-оод
  let n = 0;
  for (let e = 0; e < events.length; e++) {
    const count = e < 10 ? 3 : 2;
    for (let k = 0; k < count; k++) {
      await prisma.ticket.create({
        data: {
          quantity: ((e + k) % 5) + 1,
          note: n % 6 === 0 ? 'Урд эгнээнд суумаар байна' : null,
          buyerName: buyers[(e + k * 5) % buyers.length],
          eventId: events[e].id,
        },
      });
      n++;
    }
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
