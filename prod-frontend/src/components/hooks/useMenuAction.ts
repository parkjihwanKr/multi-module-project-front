import { useState } from "react";
import { requestAuthSession, requestLogout } from "../../features/auth/api/authSession";
import { getMyInfo } from "../../features/users/api/getMyInfo";
import { mockMyInfo } from "../../features/users/constants/mockMyInfo";

export type LogoutModalState = "closed" | "checking" | "confirm" | "notLoggedIn" | "error";

export function useMenuAction() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [logoutModalState, setLogoutModalState] = useState<LogoutModalState>("closed");
  const [notReadyOpen, setNotReadyOpen] = useState(false);

  const closeLogoutModal = () => setLogoutModalState("closed");

  const handleMenuToggle = async () => {
    if (isMenuOpen) {
      setIsMenuOpen(false);
      return;
    }

    const session = await requestAuthSession();
    setIsLoggedIn(session.isLoggedIn);
    if (session.isLoggedIn) {
      try {
        const myInfo = await getMyInfo();
        setIsAdmin(myInfo.role === "ADMIN");
      } catch {
        setIsAdmin(mockMyInfo.role === "ADMIN");
      }
    } else {
      setIsAdmin(false);
    }
    setIsMenuOpen(true);
  };

  const handleLogoutMenuClick = async () => {
    setIsMenuOpen(false);
    setLogoutModalState("checking");

    const session = await requestAuthSession();
    setLogoutModalState(session.isLoggedIn ? "confirm" : "notLoggedIn");
  };

  const handleLogoutConfirm = async () => {
    try {
      await requestLogout();
      setIsLoggedIn(false);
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
    handleMenuToggle,
    isAdmin,
    isLoggedIn,
    isMenuOpen,
    logoutModalState,
    logoutModalTitle,
    notReadyOpen,
    setNotReadyOpen,
  };
}
