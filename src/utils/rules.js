// Модель бүрийн талбарын дүрэм (өгөгдөл, код биш).
// type: 'string' | 'int' | 'boolean'
// required: POST үед заавал байх; nullable: null утга зөвшөөрөх
// int: min / max (тоо эсвэл функц); string: maxLength

const thisYear = () => new Date().getFullYear();

export const venueRules = {
  name: { type: 'string', required: true, maxLength: 100 },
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
  venueId: { type: 'int', required: true, min: 1, max: 2147483647 },
  // organizerId заавал илгээгдэх ёстой, гэхдээ null байж болно (зохион байгуулагчгүй)
  organizerId: { type: 'int', required: true, nullable: true, min: 1, max: 2147483647 },
};

// POST /events/:id/tickets — eventId-г URL-аас авна, body-оос авахгүй
export const ticketCreateRules = {
  quantity: { type: 'int', required: true, min: 1, max: 5 },
  buyerName: { type: 'string', required: true, maxLength: 100 },
  note: { type: 'string', nullable: true, maxLength: 500 },
};

// PATCH /tickets/:id — buyerName, eventId засагдахгүй
export const ticketUpdateRules = {
  quantity: { type: 'int', min: 1, max: 5 },
  note: { type: 'string', nullable: true, maxLength: 500 },
};
