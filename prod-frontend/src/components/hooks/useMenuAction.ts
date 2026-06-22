import { useState } from "react";
import { requestLogout } from "../../features/auth/api/authSession";

export type LogoutModalState = "closed" | "confirm" | "error";

export function useMenuAction() {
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
      await requestLogout();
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
    isMenuOpen,
    logoutModalState,
    logoutModalTitle: "로그 아웃",
    notReadyOpen,
    setNotReadyOpen,
  };
}
