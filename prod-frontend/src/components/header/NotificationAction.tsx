import checkIcon from "../../asset/icon/check.svg";
import closeIcon from "../../asset/icon/close.svg";
import trashIcon from "../../asset/icon/trash.svg";
import HeaderModal from "./HeaderModal";
import { useNotificationAction } from "../hooks/useNotificationAction";

export default function NotificationAction() {
  const { handleDeleteRead, handleMarkAllRead, isOpen, notifications, setIsOpen } = useNotificationAction();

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
