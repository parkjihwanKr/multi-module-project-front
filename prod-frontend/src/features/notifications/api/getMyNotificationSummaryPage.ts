import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { NotificationItem } from "../types";

type GetMyNotificationSummaryPageRequest = {
  cursor?: string | null;
  size?: number;
};

type NotificationApiItem = {
  id?: string | null;
  title?: string | null;
  message?: string | null;
  isRead?: boolean | null;
  read?: boolean | null;
  readAt?: string | null;
};

type PageResult<T> = {
  items?: T[] | null;
  nextCursor?: string | null;
  hasMore?: boolean;
};

export type NotificationSummaryPage = {
  items: NotificationItem[];
  nextCursor: string | null;
  hasMore: boolean;
};

export async function getMyNotificationSummaryPage(
  accessToken: string,
  request: GetMyNotificationSummaryPageRequest = {},
): Promise<NotificationSummaryPage> {
  const url = new URL("/v1/notifications/me", API_GATEWAY);
  url.searchParams.set("size", String(request.size ?? 15));
  if (request.cursor) url.searchParams.set("cursor", request.cursor);

  const response = await fetch(url, {
    method: "GET",
    // Notification Session Authorizer는 __Host-sessionId 쿠키를 identity source로 사용한다.
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });
  const data = await readStandardResponse<PageResult<NotificationApiItem>>(
    response,
    "Get my notification summary page",
  );

  return {
    items: (data.items ?? []).flatMap(toNotificationItem),
    nextCursor: data.nextCursor ?? null,
    hasMore: Boolean(data.hasMore),
  };
}

function toNotificationItem(item: NotificationApiItem): NotificationItem[] {
  const id = item.id?.trim();
  if (!id) return [];

  return [{
    id,
    title: item.title?.trim() || "알림",
    message: item.message?.trim() || "새로운 알림이 도착했습니다.",
    read: item.isRead ?? item.read ?? Boolean(item.readAt),
  }];
}
