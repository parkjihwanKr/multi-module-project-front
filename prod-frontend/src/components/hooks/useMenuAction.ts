import { useState } from "react";
import { checkLoginStatus, requestLogout } from "../../features/auth/api/authSession";

export type LogoutModalState = "closed" | "checking" | "confirm" | "notLoggedIn" | "error";

export function useMenuAction() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [logoutModalState, setLogoutModalState] = useState<LogoutModalState>("closed");
  const [notReadyOpen, setNotReadyOpen] = useState(false);

  const closeLogoutModal = () => setLogoutModalState("closed");

  const handleLogoutMenuClick = async () => {
    setIsMenuOpen(false);
    setLogoutModalState("checking");

    const isLoggedIn = await checkLoginStatus();
    setLogoutModalState(isLoggedIn ? "confirm" : "notLoggedIn");
  };

  const handleLogoutConfirm = async () => {
    try {
      await requestLogout();
      closeLogoutModal();
    } catch {
      setLogoutModalState("error");
    }
  };

  const logoutModalTitle =
    logoutModalState === "confirm"
      ? "로그 아웃"
      : logoutModalState === "checking"
        ? "로그인 상태 확인"
        : "로그 아웃 안내";

  return {
    closeLogoutModal,
    handleLogoutConfirm,
    handleLogoutMenuClick,
    isMenuOpen,
    logoutModalState,
    logoutModalTitle,
    notReadyOpen,
    setIsMenuOpen,
    setNotReadyOpen,
  };
}
