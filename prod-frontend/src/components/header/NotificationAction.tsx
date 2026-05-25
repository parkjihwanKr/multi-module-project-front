import { useState } from "react";
import {
  deleteReadNotifications,
  markAllNotificationsRead,
} from "../../features/notifications/api/notificationActions";
import type { NotificationItem } from "../../features/notifications/types";
import HeaderModal from "./HeaderModal";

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

export default function NotificationAction() {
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

  return (
    <>
      <button
        className="header-icon-button"
        type="button"
        aria-label="알림"
        aria-expanded={isOpen}
        aria-controls="alarm-modal"
        onClick={() => setIsOpen(true)}
      >
        <span className="bell-icon" aria-hidden="true" />
      </button>
      {isOpen ? (
        <HeaderModal labelledBy="alarm-modal-title" onClose={() => setIsOpen(false)}>
          <header className="header-modal-header">
            <h2 id="alarm-modal-title">나에게 온 알림</h2>
            <button type="button" aria-label="알림 닫기" onClick={() => setIsOpen(false)}>
              ×
            </button>
          </header>
          <div className="notification-toolbar" aria-label="알림 관리">
            <button type="button" onClick={handleMarkAllRead} aria-label="알림 모두 읽음 요청">
              <span className="read-action-icon" aria-hidden="true" />
              모두 읽음
            </button>
            <button type="button" onClick={handleDeleteRead} aria-label="읽은 알림 전체 삭제 요청">
              <span className="delete-action-icon" aria-hidden="true" />
              읽은 알림 삭제
            </button>
          </div>
          <ul className="alarm-list">
            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <li className={notification.read ? "is-read" : undefined} key={notification.id}>
                  <strong>{notification.title}</strong>
                  <span>{notification.message}</span>
                </li>
              ))
            ) : (
              <li className="is-read">
                <strong>새 알림이 없습니다</strong>
                <span>읽은 알림을 모두 정리했어요.</span>
              </li>
            )}
          </ul>
        </HeaderModal>
      ) : null}
    </>
  );
}
