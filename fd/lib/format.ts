const pad = (n: number) => String(n).padStart(2, "0");

/** "2024.11.15" */
export function formatDate(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

/** 150 → "2 цаг 30 мин" */
export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} мин`;
  return m === 0 ? `${h} цаг` : `${h} цаг ${m} мин`;
}

/**
 * The API has no image field, so each event gets one of the 10 local photos
 * by its id (decoration only).
 */
export function eventImage(id: number) {
  return `/images/events/event-${pad(((id - 1) % 10) + 1)}.jpg`;
}
