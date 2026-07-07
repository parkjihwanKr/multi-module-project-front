import { useState } from "react";
import { useAuth } from "../../features/auth/hooks/useAuth";
import { ACCESS_TOKEN_ROLE_CLAIM } from "../../features/auth/api/jwtClaims";
import { getMyInfo } from "../../features/users/api/getMyInfo";

export type LogoutModalState = "closed" | "confirm" | "error";

export function useMenuAction() {
  const { authStatus, authorize, claims, logout, setUser, user } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [logoutModalState, setLogoutModalState] = useState<LogoutModalState>("closed");
  const [notReadyOpen, setNotReadyOpen] = useState(false);

  const closeLogoutModal = () => setLogoutModalState("closed");

  const handleMenuToggle = async () => {
    const nextOpen = !isMenuOpen;
    setIsMenuOpen(nextOpen);

    if (!nextOpen || authStatus !== "authenticated") {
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
      setLogoutModalState("error");
    }
  };

  return {
    closeLogoutModal,
    handleLogoutConfirm,
    handleLogoutMenuClick,
    handleMenuToggle,
    isAdmin: ["ADMIN", "ROLE_ADMIN"].includes(
      String(claims[ACCESS_TOKEN_ROLE_CLAIM] ?? claims.role ?? user?.role ?? ""),
    ),
    isUserRole: ["USER", "ROLE_USER"].includes(
      String(claims[ACCESS_TOKEN_ROLE_CLAIM] ?? claims.role ?? user?.role ?? ""),
    ),
    isLoggedIn: authStatus === "authenticated",
    isMenuOpen,
    logoutModalState,
    logoutModalTitle: "로그 아웃",
    notReadyOpen,
    setNotReadyOpen,
  };
}
