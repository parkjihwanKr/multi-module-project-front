import type { MemeEmojiRegistrationStatus } from "../constants/memeEmojiRegistrationStatus";

export function getMemeEmojiDateParts(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})/);
  return { year: match?.[1] ?? "", month: match?.[2] ?? "" };
}

export function formatMemeEmojiDateTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "short" });
}

export function matchesMemeEmojiStatus(itemStatus: string, selectedStatus: MemeEmojiRegistrationStatus) {
  return itemStatus === selectedStatus;
}
