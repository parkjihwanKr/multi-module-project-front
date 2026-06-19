import { useState } from "react";
import {
  deleteReadNotifications,
  markAllNotificationsRead,
} from "../../features/notifications/api/notificationActions";
import type { NotificationItem } from "../../features/notifications/types";

const initialNotifications: NotificationItem[] = [
  {
    id: 1,
    title: "주문이 접수되었어요",
    message: "데일리 후드 주문이 정상적으로 접수되었습니다.",
    read: false,
  },
  {
    id: 2,
    title: "장바구니 상품 가격이 내려갔어요",
    message: "스탠드 머그컵이 오늘만 10% 할인 중입니다.",
    read: false,
  },
  {
    id: 3,
    title: "새 쿠폰이 도착했어요",
    message: "오늘 자정까지 사용할 수 있는 10% 쿠폰을 확인해보세요.",
    read: true,
  },
  ...Array.from({ length: 16 }, (_, index) => ({
    id: index + 4,
    title: `커뮤니티 알림 ${index + 1}`,
    message: `내 게시글과 상품 활동에 새 소식이 ${index + 1}건 도착했습니다.`,
    read: index % 3 === 0,
  })),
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
