import { useState } from "react";
import {
  type AuthProvider,
  guestSession,
  requestLogin,
  requestLogout,
} from "../../features/auth/api/authSession";

export function useUserAction() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(guestSession.isLoggedIn);
  const [showLoginAction, setShowLoginAction] = useState(false);
  const [username, setUsername] = useState(guestSession.username);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogout = async () => {
    setErrorMessage("");

    try {
      const session = await requestLogout();
      setIsLoggedIn(session.isLoggedIn);
      setUsername(session.username);
      setShowLoginAction(false);
    } catch {
      setErrorMessage("로그아웃에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    }
  };

  const handleProviderLogin = (provider: AuthProvider) => {
    setErrorMessage("");

    if (!requestLogin(provider)) {
      setErrorMessage("아직 준비 중인 로그인 방식입니다.");
    }
  };

  return {
    errorMessage,
    handleLogout,
    handleProviderLogin,
    isLoggedIn,
    isOpen,
    setIsOpen,
    setShowLoginAction,
    showLoginAction,
    username,
  };
}
