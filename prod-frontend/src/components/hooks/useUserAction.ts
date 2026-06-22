import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  type AuthProvider,
  guestSession,
  requestAuthSession,
  requestLogin,
  requestLogout,
} from "../../features/auth/api/authSession";
import { getMyInfo } from "../../features/users/api/getMyInfo";

export function useUserAction() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(guestSession.isLoggedIn);
  const [isCheckingSession, setIsCheckingSession] = useState(false);
  const [showLoginAction, setShowLoginAction] = useState(false);
  const [username, setUsername] = useState(guestSession.username);
  const [errorMessage, setErrorMessage] = useState("");

  const handleOpen = async () => {
    setIsOpen(true);
    setIsCheckingSession(true);
    setShowLoginAction(false);
    setErrorMessage("");

    const session = await requestAuthSession();
    setIsLoggedIn(session.isLoggedIn);

    if (!session.isLoggedIn) {
      setUsername(guestSession.username);
      setIsCheckingSession(false);
      return;
    }

    try {
      const myInfo = await getMyInfo(session.accessToken);

      if (!myInfo.name?.trim()) {
        setIsOpen(false);
        navigate("/mypage/profile/edit");
        return;
      }

      setUsername(myInfo.nickname?.trim() || myInfo.name);
    } catch {
      setUsername(guestSession.username);
      setErrorMessage("회원 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsCheckingSession(false);
    }
  };

  const handleLogout = async () => {
    setErrorMessage("");

    try {
      const session = await requestLogout();
      setIsLoggedIn(session.isLoggedIn);
      setUsername(guestSession.username);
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
    handleOpen,
    handleProviderLogin,
    isCheckingSession,
    isLoggedIn,
    isOpen,
    setIsOpen,
    setShowLoginAction,
    showLoginAction,
    username,
  };
}
