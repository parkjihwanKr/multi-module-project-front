import { useEffect, useMemo, useState } from "react";
import checkIcon from "../../asset/icon/common/check.svg";
import closeIcon from "../../asset/icon/common/close.svg";
import trashIcon from "../../asset/icon/common/trash.svg";
import HeaderModal from "./HeaderModal";
import ModalPagination from "./ModalPagination";
import { useNotificationAction } from "../hooks/useNotificationAction";

const MODAL_ITEMS_PER_PAGE = 15;

export default function NotificationAction() {
  const { handleDeleteRead, handleMarkAllRead, isOpen, notifications, setIsOpen } = useNotificationAction();
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(notifications.length / MODAL_ITEMS_PER_PAGE));
  const shouldPaginate = notifications.length > MODAL_ITEMS_PER_PAGE;

  const visibleNotifications = useMemo(() => {
    if (!shouldPaginate) {
      return notifications;
    }

    const startIndex = (currentPage - 1) * MODAL_ITEMS_PER_PAGE;
    return notifications.slice(startIndex, startIndex + MODAL_ITEMS_PER_PAGE);
  }, [currentPage, notifications, shouldPaginate]);

  useEffect(() => {
    if (!isOpen) {
      setCurrentPage(1);
    }
  }, [isOpen]);

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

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
              <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
            </button>
          </header>
          <div className="notification-toolbar" aria-label="알림 관리">
            <button type="button" onClick={handleMarkAllRead} aria-label="알림 모두 읽음 요청">
              <img className="notification-action-icon" src={checkIcon} alt="" aria-hidden="true" />
              모두 읽음
            </button>
            <button type="button" onClick={handleDeleteRead} aria-label="읽은 알림 전체 삭제 요청">
              <img className="notification-action-icon" src={trashIcon} alt="" aria-hidden="true" />
              읽은 알림 삭제
            </button>
          </div>
          <ul className="alarm-list">
            {notifications.length > 0 ? (
              visibleNotifications.map((notification) => (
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
          {shouldPaginate ? (
            <ModalPagination
              ariaLabel="알림 모달 페이지 이동"
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          ) : null}
        </HeaderModal>
      ) : null}
    </>
  );
}
