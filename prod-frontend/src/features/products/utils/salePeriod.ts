export function todayAsDateInputValue() {
  const today = new Date();
  const timezoneOffset = today.getTimezoneOffset() * 60_000;
  return new Date(today.getTime() - timezoneOffset).toISOString().slice(0, 10);
}

export function formatSalePeriod(startDate: string, endDate: string) {
  return `${startDate.replaceAll("-", ".")} ~ ${endDate.replaceAll("-", ".")}`;
}

export function toUtcStartOfDay(date: string) {
  return `${date}T00:00:00Z`;
}

export function toUtcEndOfDay(date: string) {
  return `${date}T23:59:59Z`;
}
