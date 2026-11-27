// Тасалбарын төрөл (tier) бүрийн үнэ, багтаамжийн талбарын нэр
export const TIERS = ['VIP', 'REGULAR', 'STANDING'];

const PRICE_FIELD = { VIP: 'vipPrice', REGULAR: 'regularPrice', STANDING: 'standingPrice' };
const CAPACITY_FIELD = {
  VIP: 'vipCapacity',
  REGULAR: 'regularCapacity',
  STANDING: 'standingCapacity',
};

export function tierPrice(event, tier) {
  return event[PRICE_FIELD[tier]];
}

export function tierCapacity(event, tier) {
  return event[CAPACITY_FIELD[tier]];
}

// Хөнгөлөлттэй үнэ: 100000₮, 20% → 80000₮
export function applyDiscount(price, discountPercent) {
  return Math.round((price * (100 - discountPercent)) / 100);
}

// Нэг тасалбарын үнийг сервер өөрөө тооцно (body-оос хэзээ ч авахгүй)
export function unitPrice(event, tier) {
  return applyDiscount(tierPrice(event, tier), event.discountPercent);
}

// Буцаагдаагүй тасалбаруудаас зарагдсан тоо, орлогыг энгийн JS-ээр тооцно
export function countSold(tickets) {
  const sold = { VIP: 0, REGULAR: 0, STANDING: 0, total: 0 };
  for (const t of tickets) {
    sold[t.tier] += t.quantity;
    sold.total += t.quantity;
  }
  return sold;
}

export function buildStats(tickets) {
  let revenue = 0;
  for (const t of tickets) revenue += t.unitPrice * t.quantity;
  const avg = tickets.length ? tickets.reduce((s, t) => s + t.quantity, 0) / tickets.length : 0;
  return {
    sold: countSold(tickets),
    revenue,
    avgQuantity: Math.round(avg * 10) / 10,
  };
}
