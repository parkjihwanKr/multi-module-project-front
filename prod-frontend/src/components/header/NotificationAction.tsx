import checkIcon from "../../asset/icon/common/check.svg";
import closeIcon from "../../asset/icon/common/close.svg";
import trashIcon from "../../asset/icon/common/trash.svg";
import HeaderModal from "./HeaderModal";
import ModalPagination from "./ModalPagination";
import { useNotificationAction } from "../hooks/useNotificationAction";

export default function NotificationAction() {
  const {
    currentPage,
    errorMessage,
    handleDeleteRead,
    handleMarkAllRead,
    hasMore,
    isLoading,
    isOpen,
    notifications,
    setCurrentPage,
    setIsOpen,
  } = useNotificationAction();
  const totalPages = currentPage + (hasMore ? 1 : 0);
  const shouldPaginate = currentPage > 1 || hasMore;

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
            <button type="button" onClick={handleMarkAllRead} aria-label="알림 모두 읽음">
              <img className="notification-action-icon" src={checkIcon} alt="" aria-hidden="true" />
              모두 읽음
            </button>
            <button type="button" onClick={handleDeleteRead} aria-label="읽은 알림 삭제">
              <img className="notification-action-icon" src={trashIcon} alt="" aria-hidden="true" />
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
                <strong>{isLoading ? "알림을 불러오는 중입니다." : "새 알림이 없습니다."}</strong>
                <span>{isLoading ? "잠시만 기다려 주세요." : "읽은 알림은 모두 정리되어 있습니다."}</span>
              </li>
            )}
          </ul>
          {errorMessage ? <p className="header-modal-error" role="alert">{errorMessage}</p> : null}
          {shouldPaginate ? (
            <ModalPagination
              ariaLabel="알림 페이지 이동"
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
