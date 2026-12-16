import { useEffect, useState } from "react";
import { useAuth } from "../../features/auth/hooks/useAuth";
import { getMyNotificationSummaryPage } from "../../features/notifications/api/getMyNotificationSummaryPage";
import { deleteNotifications } from "../../features/notifications/api/deleteNotifications";
import { markNotificationsRead } from "../../features/notifications/api/markNotificationsRead";
import type { NotificationItem } from "../../features/notifications/types";

const NOTIFICATIONS_PER_PAGE = 15;

export function useNotificationAction() {
  const { authStatus, authorize } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [cursorByPage, setCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isMarkingRead, setIsMarkingRead] = useState(false);
  const [isDeletingRead, setIsDeletingRead] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const currentCursor = cursorByPage[currentPage];

  useEffect(() => {
    if (!isOpen) {
      setCurrentPage(1);
      setCursorByPage({ 1: null });
      return;
    }
    if (authStatus === "checking" || currentCursor === undefined) return;
    if (authStatus !== "authenticated") {
      setNotifications([]);
      setHasMore(false);
      setErrorMessage("알림을 확인하려면 로그인해 주세요.");
      return;
    }

    let isActive = true;
    setIsLoading(true);
    setErrorMessage("");
    void authorize((accessToken) => getMyNotificationSummaryPage(accessToken, {
      cursor: currentCursor,
      size: NOTIFICATIONS_PER_PAGE,
    }))
      .then((page) => {
        if (!isActive) return;
        setNotifications(page.items);
        setHasMore(page.hasMore);
        setCursorByPage((current) => ({ ...current, [currentPage + 1]: page.nextCursor }));
      })
      .catch(() => {
        if (!isActive) return;
        setNotifications([]);
        setHasMore(false);
        setErrorMessage("알림을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [authStatus, authorize, currentCursor, currentPage, isOpen]);

  const handleMarkAllRead = async () => {
    const unreadIdList = notifications.filter((notification) => !notification.read).map((notification) => notification.id);
    if (unreadIdList.length === 0 || isMarkingRead) return;

    setIsMarkingRead(true);
    setErrorMessage("");
    try {
      await authorize((accessToken) => markNotificationsRead(accessToken, unreadIdList));
      setNotifications((currentNotifications) => currentNotifications.map((notification) => ({
        ...notification,
        read: true,
      })));
    } catch {
      setErrorMessage("알림을 읽음 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsMarkingRead(false);
    }
  };

  const handleDeleteRead = async (): Promise<boolean> => {
    const readIdList = notifications.filter((notification) => notification.read).map((notification) => notification.id);
    if (readIdList.length === 0 || isDeletingRead) return false;

    setIsDeletingRead(true);
    setErrorMessage("");
    try {
      await authorize((accessToken) => deleteNotifications(accessToken, readIdList));
      setNotifications((currentNotifications) => currentNotifications.filter((notification) => !notification.read));
      return true;
    } catch {
      setErrorMessage("읽은 알림을 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      return false;
    } finally {
      setIsDeletingRead(false);
    }
  };

  const handleMarkRead = async (notificationId: string) => {
    if (isMarkingRead) return;
    const targetNotification = notifications.find((notification) => notification.id === notificationId);
    if (!targetNotification || targetNotification.read) return;

    setNotifications((currentNotifications) => currentNotifications.map((notification) => (
      notification.id === notificationId ? { ...notification, read: true } : notification
    )));
    setIsMarkingRead(true);
    setErrorMessage("");
    try {
      await authorize((accessToken) => markNotificationsRead(accessToken, [notificationId]));
    } catch {
      setNotifications((currentNotifications) => currentNotifications.map((notification) => (
        notification.id === notificationId ? { ...notification, read: targetNotification.read } : notification
      )));
      setErrorMessage("알림을 읽음 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsMarkingRead(false);
    }
  };

  const handleDelete = async (notificationId: string) => {
    setErrorMessage("");
    try {
      await authorize((accessToken) => deleteNotifications(accessToken, [notificationId]));
      setNotifications((currentNotifications) => currentNotifications.filter((notification) => notification.id !== notificationId));
    } catch {
      setErrorMessage("알림을 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
  };

  return {
    currentPage,
    errorMessage,
    handleDeleteRead,
    handleDelete,
    handleMarkRead,
    handleMarkAllRead,
    hasMore,
    isLoading,
    isDeletingRead,
    isMarkingRead,
    isOpen,
    notifications,
    readNotificationCount: notifications.filter((notification) => notification.read).length,
    setCurrentPage,
    setIsOpen,
  };
}
