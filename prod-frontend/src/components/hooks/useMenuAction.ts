import { useState } from "react";
import { useAuth } from "../../features/auth/hooks/useAuth";
import { ACCESS_TOKEN_ROLE_CLAIM } from "../../features/auth/api/jwtClaims";
import { getMyInfo } from "../../features/users/api/getMyInfo";

export type LogoutModalState = "closed" | "confirm";
const ADMIN_ROLES = new Set(["ADMIN", "ROLE_ADMIN"]);

export function useMenuAction() {
  const { authStatus, authorize, claims, logout, setUser, user } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [logoutModalState, setLogoutModalState] = useState<LogoutModalState>("closed");
  const [notReadyOpen, setNotReadyOpen] = useState(false);

  const closeLogoutModal = () => setLogoutModalState("closed");
  const role = String(user?.role ?? claims[ACCESS_TOKEN_ROLE_CLAIM] ?? claims.role ?? "").trim().toUpperCase();

  const handleMenuToggle = async () => {
    const nextOpen = !isMenuOpen;
    setIsMenuOpen(nextOpen);

    if (!nextOpen || authStatus !== "authenticated") {
      return;
    }

    if (user) {
      return;
    }

    try {
      const myInfo = await authorize(getMyInfo);
      setUser(myInfo);
    } catch {
      // 메뉴 자체는 계속 사용할 수 있게 두고, role 동기화 실패만 조용히 무시합니다.
    }
  };

  const handleLogoutMenuClick = () => {
    setIsMenuOpen(false);
    setLogoutModalState("confirm");
  };

  const handleLogoutConfirm = async () => {
    try {
      await logout();
      closeLogoutModal();
    } catch {
      // requestLogout이 StandardResponseErrorModal로 오류를 표시한다.
      closeLogoutModal();
    }
  };

  return {
    closeLogoutModal,
    handleLogoutConfirm,
    handleLogoutMenuClick,
    handleMenuToggle,
    isAdmin: ADMIN_ROLES.has(role),
    isUserRole: ["USER", "ROLE_USER"].includes(role),
    isLoggedIn: authStatus === "authenticated",
    isMenuOpen,
    logoutModalState,
    logoutModalTitle: "로그 아웃",
    notReadyOpen,
    setNotReadyOpen,
  };
}
