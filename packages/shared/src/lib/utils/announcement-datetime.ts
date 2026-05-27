/** Merge HTML date + time inputs into an ISO timestamp. */
export function mergeEventDateTime(date: string, time: string): string | null {
  if (!date) return null;
  const timePart = time || "00:00";
  const parsed = new Date(`${date}T${timePart}`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

function formatYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Bulletin Sunday for export filter: the event date if it is a Sunday,
 * otherwise the next Sunday on or after the event date.
 */
export function computeTargetSunday(eventDateYmd: string): string {
  const [y, m, d] = eventDateYmd.split("-").map(Number);
  const date = new Date(y, m - 1, d);

  if (date.getDay() === 0) {
    return eventDateYmd;
  }

  const daysUntilSunday = 7 - date.getDay();
  date.setDate(date.getDate() + daysUntilSunday);
  return formatYmd(date);
}
