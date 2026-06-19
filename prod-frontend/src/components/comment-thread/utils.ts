export function formatCommentDate(value: string | undefined, offset: number) {
  const fallback = new Date(2026, 4, 20, 14, 32 - offset * 17);
  const date = value ? new Date(value) : fallback;
  if (Number.isNaN(date.getTime())) return value ?? "2026.05.20 · 14:32";

  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  const hour = `${date.getHours()}`.padStart(2, "0");
  const minute = `${date.getMinutes()}`.padStart(2, "0");

  return `${year}.${month}.${day} · ${hour}:${minute}`;
}
