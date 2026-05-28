import { useState } from "react";
import {
  deleteReadNotifications,
  markAllNotificationsRead,
} from "../../features/notifications/api/notificationActions";
import type { NotificationItem } from "../../features/notifications/types";

const initialNotifications: NotificationItem[] = [
  {
    id: 1,
    title: "주문이 접수됐어요",
    message: "데일리 후드 주문이 정상적으로 접수되었습니다.",
    read: false,
  },
  {
    id: 2,
    title: "장바구니 상품 가격이 내려갔어요",
    message: "웃참 실패 머그컵이 오늘만 10% 할인 중입니다.",
    read: false,
  },
  {
    id: 3,
    title: "새 쿠폰이 도착했어요",
    message: "오늘 자정까지 사용할 수 있는 10% 쿠폰을 확인해보세요.",
    read: true,
  },
];

export function useNotificationAction() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);

  const handleMarkAllRead = () => {
    setNotifications((currentNotifications) => {
      void markAllNotificationsRead(currentNotifications);
      return currentNotifications.map((notification) => ({
        ...notification,
        read: true,
      }));
    });
  };

  const handleDeleteRead = () => {
    setNotifications((currentNotifications) => {
      void deleteReadNotifications(currentNotifications);
      return currentNotifications.filter((notification) => !notification.read);
    });
  };

  return {
    handleDeleteRead,
    handleMarkAllRead,
    isOpen,
    notifications,
    setIsOpen,
  };
}
