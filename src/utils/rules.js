// Модель бүрийн талбарын дүрэм (өгөгдөл, код биш).
// type: 'string' | 'int' | 'boolean' | 'enum' | 'date'
// required: POST үед заавал байх; nullable: null утга зөвшөөрөх
// int: min / max (тоо эсвэл функц); string: maxLength, format ('email' | 'url'); enum: values

const thisYear = () => new Date().getFullYear();

export const TIER_VALUES = ['VIP', 'REGULAR', 'STANDING'];
export const STATUS_VALUES = ['PAID', 'REFUND_REQUESTED', 'REFUNDED', 'REFUND_REJECTED'];

const MAX_PRICE = 100000000; // 100 сая ₮
const MAX_CAPACITY = 100000;

export const venueRules = {
  name: { type: 'string', required: true, maxLength: 100 },
  address: { type: 'string', nullable: true, maxLength: 200 },
};

export const organizerRules = {
  name: { type: 'string', required: true, maxLength: 100 },
  foundedYear: { type: 'int', nullable: true, min: 1900, max: thisYear },
};

export const eventRules = {
  title: { type: 'string', required: true, maxLength: 200 },
  year: { type: 'int', required: true, min: 1900, max: () => thisYear() + 1 },
  durationMin: { type: 'int', required: true, min: 1, max: 1440 },
  description: { type: 'string', nullable: true, maxLength: 2000 },
  isOpen: { type: 'boolean' },
  isFeatured: { type: 'boolean' },
  startsAt: { type: 'date', nullable: true },
  imageUrl: { type: 'string', nullable: true, maxLength: 500, format: 'url' },
  specialGuests: { type: 'string', nullable: true, maxLength: 500 },
  discountPercent: { type: 'int', min: 0, max: 90 },
  vipPrice: { type: 'int', required: true, min: 0, max: MAX_PRICE },
  vipCapacity: { type: 'int', required: true, min: 0, max: MAX_CAPACITY },
  regularPrice: { type: 'int', required: true, min: 0, max: MAX_PRICE },
  regularCapacity: { type: 'int', required: true, min: 0, max: MAX_CAPACITY },
  standingPrice: { type: 'int', required: true, min: 0, max: MAX_PRICE },
  standingCapacity: { type: 'int', required: true, min: 0, max: MAX_CAPACITY },
  venueId: { type: 'int', required: true, min: 1, max: 2147483647 },
  // organizerId заавал илгээгдэх ёстой, гэхдээ null байж болно (зохион байгуулагчгүй)
  organizerId: { type: 'int', required: true, nullable: true, min: 1, max: 2147483647 },
};

// POST /events/:id/tickets — eventId, unitPrice, status-ыг body-оос авахгүй
export const ticketCreateRules = {
  quantity: { type: 'int', required: true, min: 1, max: 5 },
  tier: { type: 'enum', required: true, values: TIER_VALUES },
  buyerName: { type: 'string', required: true, maxLength: 100 },
  buyerEmail: { type: 'string', nullable: true, maxLength: 200, format: 'email' },
  buyerPhone: { type: 'string', nullable: true, maxLength: 30 },
  note: { type: 'string', nullable: true, maxLength: 500 },
};

// PATCH /tickets/:id — buyerName, tier, eventId засагдахгүй
export const ticketUpdateRules = {
  quantity: { type: 'int', min: 1, max: 5 },
  note: { type: 'string', nullable: true, maxLength: 500 },
  status: { type: 'enum', values: STATUS_VALUES },
  refundBank: { type: 'string', nullable: true, maxLength: 100 },
  refundAccount: { type: 'string', nullable: true, maxLength: 50 },
  buyerEmail: { type: 'string', nullable: true, maxLength: 200, format: 'email' },
  buyerPhone: { type: 'string', nullable: true, maxLength: 30 },
};
