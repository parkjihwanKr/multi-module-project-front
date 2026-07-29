import { useEffect, useState } from "react";
import { useAuth } from "../../features/auth/hooks/useAuth";
import { getMyNotificationSummaryPage } from "../../features/notifications/api/getMyNotificationSummaryPage";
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

  const handleMarkAllRead = () => {
    setNotifications((currentNotifications) => currentNotifications.map((notification) => ({
      ...notification,
      read: true,
    })));
  };

  const handleDeleteRead = () => {
    setNotifications((currentNotifications) => currentNotifications.filter((notification) => !notification.read));
  };

  return {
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
  };
}
