/** 89000 → "89’000₮" (exactly like the design). */
export function formatPrice(value: number) {
  return `${Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "’")}₮`;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** "10.31" */
export function formatShortDate(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  return `${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

/** "2024.11.15" */
export function formatDate(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

/** "19:00" */
export function formatTime(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Date → "YYYY-MM-DD" in local time (for the ?date= filter). */
export function toDateParam(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Local Date + "19:30" → ISO string with the browser's offset. */
export function combineDateTime(date: Date, hour: number, minute: number) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute);
  return d.toISOString();
}
