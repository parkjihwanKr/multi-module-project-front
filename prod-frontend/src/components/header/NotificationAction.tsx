import { useState } from "react";
import checkIcon from "../../asset/icon/common/check.svg";
import closeIcon from "../../asset/icon/common/close.svg";
import menuVerticalDotsIcon from "../../asset/icon/common/menu-vertical-dots.svg";
import uncheckIcon from "../../asset/icon/common/uncheck.svg";
import ModalButton from "../ModalButton";
import ActionSummaryModal from "./ActionSummaryModal";
import HeaderModal from "./HeaderModal";
import ModalPagination from "./ModalPagination";
import { useNotificationAction } from "../hooks/useNotificationAction";

export default function NotificationAction() {
  const action = useNotificationAction();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const unreadNotificationCount = action.notifications.filter((notification) => !notification.read).length;
  const totalPages = action.currentPage + (action.hasMore ? 1 : 0);
  const shouldPaginate = action.currentPage > 1 || action.hasMore;

  return <>
    <button className="header-icon-button" type="button" aria-label="알림" aria-expanded={action.isOpen} aria-controls="alarm-modal" onClick={() => action.setIsOpen(true)}><span className="bell-icon" aria-hidden="true" /></button>
    {action.isOpen ? <ActionSummaryModal className="notification-header-modal" titleId="alarm-modal-title" title="나에게 온 알림" eyebrow="NOTIFICATIONS" description={unreadNotificationCount ? `읽지 않은 알림 ${unreadNotificationCount}개` : "새로운 알림을 확인해 보세요."} viewAllTo="/notifications" closeLabel="알림 닫기" onClose={() => action.setIsOpen(false)}>
      <section className="notification-modal-content">
        <div className="notification-scroll-area">
          {action.notifications.length ? <div className="notification-groups">
            <NotificationGroup title="읽지 않은 알림" notifications={action.notifications.filter((item) => !item.read)} onDelete={action.handleDelete} onMarkRead={action.handleMarkRead} />
            <NotificationGroup title="읽은 알림" notifications={action.notifications.filter((item) => item.read)} onDelete={action.handleDelete} onMarkRead={action.handleMarkRead} />
          </div> : <ul className="alarm-list"><li className="notification-empty-state is-read"><strong>{action.isLoading ? "알림을 불러오는 중입니다." : "새 알림이 없습니다."}</strong></li></ul>}
        </div>
        {action.errorMessage ? <p className="header-modal-error" role="alert">{action.errorMessage}</p> : null}
        <div className="notification-toolbar" aria-label="알림 관리" aria-busy={action.isMarkingRead || action.isDeletingRead}>
          <ModalButton color="brown" onClick={() => void action.handleMarkAllRead()} disabled={!unreadNotificationCount || action.isMarkingRead}>{action.isMarkingRead ? "처리 중" : "모두 읽음"}</ModalButton>
          <ModalButton color="red" onClick={() => setIsDeleteConfirmOpen(true)} disabled={!action.readNotificationCount || action.isDeletingRead}>{action.isDeletingRead ? "삭제 중" : "읽은 알림 삭제"}</ModalButton>
        </div>
        {shouldPaginate ? <ModalPagination ariaLabel="알림 페이지 이동" currentPage={action.currentPage} totalPages={totalPages} onPageChange={action.setCurrentPage} /> : null}
      </section>
    </ActionSummaryModal> : null}
    {isDeleteConfirmOpen ? <HeaderModal labelledBy="delete-read-notifications-title" onClose={() => setIsDeleteConfirmOpen(false)}>
      <header className="header-modal-header"><h2 id="delete-read-notifications-title">읽은 알림 삭제</h2><button className="action-modal-close" type="button" aria-label="닫기" onClick={() => setIsDeleteConfirmOpen(false)}><img className="modal-close-icon" src={closeIcon} alt="" /></button></header>
      <div className="header-modal-content"><strong className="modal-center-message">읽은 알림을 모두 삭제할까요?</strong><div className="modal-action-row"><button type="button" disabled={action.isDeletingRead} onClick={() => void action.handleDeleteRead().then((deleted) => deleted && setIsDeleteConfirmOpen(false))}>삭제</button><button type="button" disabled={action.isDeletingRead} onClick={() => setIsDeleteConfirmOpen(false)}>취소</button></div></div>
    </HeaderModal> : null}
  </>;
}

export function NotificationGroup({ title, notifications, onDelete, onMarkRead }: {
  title: string;
  notifications: ReturnType<typeof useNotificationAction>["notifications"];
  onDelete: (id: string) => Promise<void>;
  onMarkRead: (id: string) => Promise<void>;
}) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  if (!notifications.length) return null;
  return <section className="notification-group" aria-label={title}>
    <h3>{title}<span>{notifications.length}</span></h3>
    <ul className="alarm-list">{notifications.map((notification) => <li key={notification.id} className={notification.read ? "is-read" : "is-unread"} role={notification.read ? undefined : "button"} tabIndex={notification.read ? undefined : 0} onClick={() => !notification.read && void onMarkRead(notification.id)} onKeyDown={(event) => { if (!notification.read && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); void onMarkRead(notification.id); } }}>
      <span className="notification-item-icon" aria-hidden="true"><span className="bell-icon" /></span>
      <div className="notification-item-copy"><strong>{notification.title}</strong><span>{notification.message}</span></div>
      <span className="notification-item-state"><img src={notification.read ? checkIcon : uncheckIcon} alt="" />{notification.read ? "읽음" : "새 알림"}</span>
      <div className="notification-item-menu" onClick={(event) => event.stopPropagation()}><button type="button" aria-label="알림 메뉴" aria-expanded={openMenuId === notification.id} onClick={() => setOpenMenuId((current) => current === notification.id ? null : notification.id)}><img src={menuVerticalDotsIcon} alt="" /></button>{openMenuId === notification.id ? <div className="notification-item-dropdown" role="menu">{!notification.read ? <button type="button" role="menuitem" onClick={() => { setOpenMenuId(null); void onMarkRead(notification.id); }}>읽음 처리</button> : null}<button type="button" role="menuitem" onClick={() => { setOpenMenuId(null); void onDelete(notification.id); }}>알림 삭제</button></div> : null}</div>
    </li>)}</ul>
  </section>;
}
