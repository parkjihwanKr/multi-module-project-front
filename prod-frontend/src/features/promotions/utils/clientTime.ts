export function getClientTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

export function toClientOffsetDateTime(date: string, time: "00:00:00" | "23:59:00"): string {
  if (!date) return "";

  const localDateTime = new Date(`${date}T${time}`);
  const offsetMinutes = -localDateTime.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const absoluteMinutes = Math.abs(offsetMinutes);
  const hour = String(Math.floor(absoluteMinutes / 60)).padStart(2, "0");
  const minute = String(absoluteMinutes % 60).padStart(2, "0");
  return `${date}T${time}.000${sign}${hour}:${minute}`;
}
