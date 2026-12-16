export const KOREA_TIME_ZONE = "Asia/Seoul";

export function getKoreaDateParts(value: Date | string): Partial<Record<Intl.DateTimeFormatPartTypes, string>> {
  const parts = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
    month: "2-digit",
    timeZone: KOREA_TIME_ZONE,
    year: "numeric",
  }).formatToParts(new Date(value));
  return Object.fromEntries(parts.map((part) => [part.type, part.value]));
}

export function toKoreaDateInputValue(value: Date | string): string {
  const parts = getKoreaDateParts(value);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function formatKoreaDate(value: Date | string): string {
  const parts = getKoreaDateParts(value);
  return `${parts.year}. ${Number(parts.month)}. ${Number(parts.day)}.`;
}

export function formatKoreaDateTime(value: Date | string): string {
  const parts = getKoreaDateParts(value);
  return `${parts.year}.${parts.month}.${parts.day} · ${parts.hour}:${parts.minute}`;
}

export function createKoreaCalendarDate(value: Date | string): Date {
  const [year, month, day] = toKoreaDateInputValue(value).split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function toKoreaIsoInstant(date: string, time: "00:00:00" | "23:59:00" | "16:30:00" | "17:15:00"): string {
  if (!date) return "";
  return `${date}T${time}.000+09:00`;
}

export function toKoreaUtcInstant(date: string, time: Parameters<typeof toKoreaIsoInstant>[1]): string {
  return date ? new Date(toKoreaIsoInstant(date, time)).toISOString().replace(".000Z", "Z") : "";
}
