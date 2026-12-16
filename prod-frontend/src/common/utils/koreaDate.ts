const KOREA_TIME_ZONE = "Asia/Seoul";

export function formatKoreaDate(value?: string | null): string {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: KOREA_TIME_ZONE,
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function formatKoreaDateRange(startAt?: string | null, endAt?: string | null): string {
  return `${formatKoreaDate(startAt)} ~ ${formatKoreaDate(endAt)}`;
}
