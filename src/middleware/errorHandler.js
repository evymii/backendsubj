import { Prisma } from '@prisma/client';
import { HttpError } from '../utils/HttpError.js';

// Алдааны хариуг { message, field } хэлбэрээр явуулна
function send(res, status, message, field) {
  const body = { message };
  if (field) body.field = field;
  res.status(status).json(body);
}

// P2002: meta.target нь ['name'] эсвэл ['eventId', 'buyerName'] байна
function uniqueField(meta) {
  const target = meta && meta.target;
  if (Array.isArray(target)) return target[target.length - 1];
  if (typeof target === 'string') return target;
  return undefined;
}

// P2003: meta.constraint (эсвэл meta.field_name) нь "Event_venueId_fkey" гэх мэт байна
function foreignKeyField(meta) {
  const name = meta && (meta.constraint || meta.field_name);
  if (typeof name !== 'string') return undefined;
  if (name.includes('venueId')) return 'venueId';
  if (name.includes('organizerId')) return 'organizerId';
  if (name.includes('eventId')) return 'eventId';
  return undefined;
}

// Prisma-гийн алдааны кодыг HTTP статус руу хөрвүүлэх ЦОР ГАНЦ газар
export function errorHandler(err, req, res, _next) {
  if (err instanceof HttpError) {
    return send(res, err.status, err.message, err.field);
  }

  if (err.type === 'entity.parse.failed') {
    return send(res, 400, 'JSON буруу байна');
  }

  // express.json()-ийн бусад алдаа (хэт том body, буруу charset г.м.)
  if (err.type && err.status >= 400 && err.status < 500) {
    return send(res, err.status, 'Хүсэлтийн body буруу байна');
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const field = uniqueField(err.meta);
      if (field === 'buyerName') {
        return send(
          res,
          409,
          'Энэ худалдан авагч энэ арга хэмжээнд аль хэдийн тасалбар авсан байна',
          field,
        );
      }
      return send(res, 409, `${field || 'Утга'} давхардсан байна`, field);
    }
    if (err.code === 'P2025') {
      return send(res, 404, 'Бичлэг олдсонгүй');
    }
    if (err.code === 'P2003') {
      const field = foreignKeyField(err.meta);
      // DELETE үед: өөр бичлэг холбогдсон тул устгах боломжгүй
      if (req.method === 'DELETE') {
        return send(res, 409, 'Холбоотой бичлэг байгаа тул устгах боломжгүй');
      }
      // POST/PATCH үед: илгээсэн id-тай бичлэг байхгүй
      return send(res, 400, `${field || 'Холбоос'} буруу байна: ийм бичлэг байхгүй`, field);
    }
  }

  // onDelete: Restrict зөрчвөл PostgreSQL 23001 код буцаадаг. Prisma 6 үүнийг
  // P2003 болгодоггүй тул энд шууд шалгана: байршилд арга хэмжээ байгаа → 409
  if (err instanceof Prisma.PrismaClientUnknownRequestError && err.message.includes('23001')) {
    return send(res, 409, 'Энэ байршилд арга хэмжээ бүртгэлтэй тул устгах боломжгүй');
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    return send(res, 400, 'Өгөгдөл буруу байна');
  }

  // Хүлээгдээгүй алдаа: stack-ийг зөвхөн терминалд хэвлэнэ
  console.error(err.stack || err);
  send(res, 500, 'Серверийн алдаа');
}
