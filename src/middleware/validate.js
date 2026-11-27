import { HttpError } from '../utils/HttpError.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})?)?$/;

// min / max нь тоо эсвэл функц (жишээ нь "одоогийн он + 1") байж болно
function limit(value) {
  return typeof value === 'function' ? value() : value;
}

// Нэг талбарыг шалгаж, хадгалах утгыг буцаана. Буруу бол HttpError шидэнэ.
function checkField(key, value, rule) {
  if (value === null) {
    if (rule.nullable) return null;
    throw new HttpError(400, `${key} null байж болохгүй`, key);
  }

  if (rule.type === 'string') {
    if (typeof value !== 'string' || value.trim() === '') {
      throw new HttpError(400, `${key} нь хоосон биш текст байх ёстой`, key);
    }
    const text = value.trim();
    if (rule.maxLength && text.length > rule.maxLength) {
      throw new HttpError(400, `${key} хамгийн ихдээ ${rule.maxLength} тэмдэгт байна`, key);
    }
    if (rule.format === 'email' && !EMAIL_RE.test(text)) {
      throw new HttpError(400, `${key} нь зөв имэйл хаяг байх ёстой`, key);
    }
    if (rule.format === 'url' && !/^(https?:\/\/|\/)/.test(text)) {
      throw new HttpError(400, `${key} нь http://, https:// эсвэл / -ээр эхлэх ёстой`, key);
    }
    return text;
  }

  if (rule.type === 'int') {
    const min = limit(rule.min);
    const max = limit(rule.max);
    const ok =
      typeof value === 'number' &&
      Number.isInteger(value) &&
      (min === undefined || value >= min) &&
      (max === undefined || value <= max);
    if (!ok) {
      throw new HttpError(400, `${key} нь ${min}-${max} хооронд бүхэл тоо байх ёстой`, key);
    }
    return value;
  }

  if (rule.type === 'boolean') {
    if (typeof value !== 'boolean') {
      throw new HttpError(400, `${key} нь true эсвэл false байх ёстой`, key);
    }
    return value;
  }

  if (rule.type === 'enum') {
    if (!rule.values.includes(value)) {
      throw new HttpError(400, `${key} нь ${rule.values.join(', ')}-ийн аль нэг байх ёстой`, key);
    }
    return value;
  }

  if (rule.type === 'date') {
    if (typeof value !== 'string' || !DATE_RE.test(value) || Number.isNaN(Date.parse(value))) {
      throw new HttpError(
        400,
        `${key} нь ISO огноо байх ёстой (жишээ: 2026-12-05T19:00:00+08:00)`,
        key,
      );
    }
    return new Date(value);
  }

  throw new Error(`Тодорхойгүй дүрмийн төрөл: ${rule.type}`);
}

// validate(rules) — POST: бүх required талбар заавал
// validate(rules, { partial: true }) — PATCH: зөвхөн илгээсэн талбаруудыг шалгана
export function validate(rules, { partial = false } = {}) {
  return (req, res, next) => {
    const body = req.body;

    // 1. body нь энгийн объект байх ёстой (массив, null биш)
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      throw new HttpError(400, 'Хүсэлтийн body нь JSON объект байх ёстой');
    }

    // 2. Мэдэгдэхгүй талбар (id, createdAt гэх мэт) → 400
    for (const key of Object.keys(body)) {
      if (!Object.hasOwn(rules, key)) {
        throw new HttpError(400, `${key} талбарыг илгээх боломжгүй`, key);
      }
    }

    // 3. PATCH дээр хоосон body → 400
    if (partial && Object.keys(body).length === 0) {
      throw new HttpError(400, 'Өөрчлөх талбар илгээгээгүй байна');
    }

    const data = {};
    for (const [key, rule] of Object.entries(rules)) {
      const value = body[key];
      if (value === undefined) {
        if (!partial && rule.required) {
          throw new HttpError(400, `${key} заавал шаардлагатай`, key);
        }
        continue;
      }
      data[key] = checkField(key, value, rule);
    }

    // 4. year болон startsAt хоёулаа ирвэл он нь таарах ёстой
    if (data.year !== undefined && data.startsAt instanceof Date) {
      if (data.startsAt.getFullYear() !== data.year) {
        throw new HttpError(400, 'startsAt-ийн он year-тэй таарахгүй байна', 'startsAt');
      }
    }

    // Шалгасан, цэвэрлэсэн утгуудыг controller ашиглана
    req.body = data;
    next();
  };
}
