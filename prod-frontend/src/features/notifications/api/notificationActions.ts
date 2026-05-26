import type { NotificationItem } from "../types";

export async function markAllNotificationsRead(items: NotificationItem[]): Promise<NotificationItem[]> {
  return items.map((item) => ({
    ...item,
    read: true,
  }));
}

export async function deleteReadNotifications(items: NotificationItem[]): Promise<NotificationItem[]> {
  return items.filter((item) => !item.read);
}
