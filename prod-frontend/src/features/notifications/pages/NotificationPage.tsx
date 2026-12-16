import { useEffect, useState } from "react";
import checkIcon from "../../../asset/icon/common/check.svg";
import closeIcon from "../../../asset/icon/common/close.svg";
import trashIcon from "../../../asset/icon/common/trash.svg";
import ModalPagination from "../../../components/header/ModalPagination";
import { NotificationGroup } from "../../../components/header/NotificationAction";
import HeaderModal from "../../../components/header/HeaderModal";
import CommerceActionButton from "../../../components/CommerceActionButton";
import { useNotificationAction } from "../../../components/hooks/useNotificationAction";
import SiteLayout from "../../../components/SiteLayout";

export default function NotificationPage() {
  const action = useNotificationAction();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const totalPages = action.currentPage + (action.hasMore ? 1 : 0);
  const shouldPaginate = action.currentPage > 1 || action.hasMore;

  useEffect(() => {
    action.setIsOpen(true);
    return () => action.setIsOpen(false);
  }, [action.setIsOpen]);

  return <SiteLayout>
    <section className="notification-page" aria-labelledby="notification-page-title">
      <header><h1 id="notification-page-title">나에게 온 알림</h1></header>
      <section className="notification-page-panel notification-modal-content">
        <div className="notification-scroll-area">
          {action.notifications.length ? <div className="notification-groups">
            <NotificationGroup title="읽지 않은 알림" notifications={action.notifications.filter((item) => !item.read)} onDelete={action.handleDelete} onMarkRead={action.handleMarkRead} />
            <NotificationGroup title="읽은 알림" notifications={action.notifications.filter((item) => item.read)} onDelete={action.handleDelete} onMarkRead={action.handleMarkRead} />
          </div> : <ul className="alarm-list"><li className="notification-empty-state is-read"><strong>{action.isLoading ? "알림을 불러오는 중입니다." : "새 알림이 없습니다."}</strong></li></ul>}
        </div>
        {action.errorMessage ? <p className="header-modal-error" role="alert">{action.errorMessage}</p> : null}
        <div className="notification-toolbar" aria-label="알림 관리">
          <CommerceActionButton className="notification-toolbar-button" variant="primary"
            onClick={() => void action.handleMarkAllRead()}
            disabled={!action.notifications.some((notification) => !notification.read) || action.isMarkingRead}>
            <img className="notification-action-icon" src={checkIcon} alt="" />모두 읽음
          </CommerceActionButton>
          <CommerceActionButton className="notification-toolbar-button"
            onClick={() => setIsDeleteConfirmOpen(true)}
            disabled={!action.readNotificationCount || action.isDeletingRead}>
            <img className="notification-action-icon" src={trashIcon} alt="" />읽은 알림 삭제
          </CommerceActionButton>
        </div>
        {shouldPaginate ? <ModalPagination ariaLabel="알림 페이지 이동" currentPage={action.currentPage} totalPages={totalPages} onPageChange={action.setCurrentPage} /> : null}
      </section>
    </section>
    {isDeleteConfirmOpen ? <HeaderModal labelledBy="notification-page-delete-title" onClose={() => setIsDeleteConfirmOpen(false)}>
      <header className="header-modal-header"><h2 id="notification-page-delete-title">읽은 알림 삭제</h2><button className="action-modal-close" type="button" aria-label="닫기" onClick={() => setIsDeleteConfirmOpen(false)}><img className="modal-close-icon" src={closeIcon} alt="" /></button></header>
      <div className="header-modal-content"><strong className="modal-center-message">읽은 알림을 모두 삭제할까요?</strong><div className="modal-action-row"><button type="button" disabled={action.isDeletingRead} onClick={() => void action.handleDeleteRead().then((deleted) => deleted && setIsDeleteConfirmOpen(false))}>삭제</button><button type="button" onClick={() => setIsDeleteConfirmOpen(false)}>취소</button></div></div>
    </HeaderModal> : null}
  </SiteLayout>;
}
