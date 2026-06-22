import { useState } from "react";
import { useAuth } from "../../features/auth/hooks/useAuth";
import { ACCESS_TOKEN_ROLE_CLAIM } from "../../features/auth/api/jwtClaims";

export type LogoutModalState = "closed" | "confirm" | "error";

export function useMenuAction() {
  const { authStatus, claims, logout, user } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [logoutModalState, setLogoutModalState] = useState<LogoutModalState>("closed");
  const [notReadyOpen, setNotReadyOpen] = useState(false);

  const closeLogoutModal = () => setLogoutModalState("closed");

  const handleMenuToggle = () => setIsMenuOpen((current) => !current);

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
    isLoggedIn: authStatus === "authenticated",
    isMenuOpen,
    logoutModalState,
    logoutModalTitle: "로그 아웃",
    notReadyOpen,
    setNotReadyOpen,
  };
}
