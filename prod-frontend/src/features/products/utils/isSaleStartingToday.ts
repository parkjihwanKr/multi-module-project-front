import { toKoreaDateInputValue } from "../../../utils/koreaTime";

export function isSaleStartingToday(saleStartAt?: string | null, today = new Date()): boolean {
  if (!saleStartAt?.trim()) return false;

  const start = new Date(saleStartAt);
  if (Number.isNaN(start.getTime())) return false;

  return toKoreaDateInputValue(start) === toKoreaDateInputValue(today);
}
