import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  type AuthProvider,
  requestLogin,
} from "../../features/auth/api/authSession";
import { useAuth } from "../../features/auth/hooks/useAuth";
import { getMyInfo } from "../../features/users/api/getMyInfo";

export function useUserAction() {
  const navigate = useNavigate();
  const { authStatus, authorize, logout, setUser, user, username } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoadingUser, setIsLoadingUser] = useState(false);
  const [showLoginAction, setShowLoginAction] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleOpen = async () => {
    setIsOpen(true);
    setShowLoginAction(false);
    setErrorMessage("");

    if (authStatus !== "authenticated") {
      return;
    }

    const myInfo = user ?? await loadMyInfo();

    if (!myInfo) {
      return;
    }

    if (!myInfo.name?.trim()) {
      setIsOpen(false);
      navigate("/mypage/profile/edit");
      return;
    }

    setUser(myInfo);
  };

  const loadMyInfo = async () => {
    setIsLoadingUser(true);
    try {
      return await authorize(getMyInfo);
    } catch {
      setErrorMessage("회원 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      return null;
    } finally {
      setIsLoadingUser(false);
    }
  };

  const handleLogout = async () => {
    setErrorMessage("");

    try {
      await logout();
      setShowLoginAction(false);
    } catch {
      // requestLogout이 StandardResponseErrorModal로 오류를 표시한다.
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
    isCheckingSession: authStatus === "checking" || isLoadingUser,
    isLoggedIn: authStatus === "authenticated",
    isOpen,
    setIsOpen,
    setShowLoginAction,
    showLoginAction,
    username,
  };
}
