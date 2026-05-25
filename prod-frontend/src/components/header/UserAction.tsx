import { useState } from "react";
import { requestLogout } from "../../features/auth/api/authSession";
import HeaderModal from "./HeaderModal";
import LoginAction from "./LoginAction";

export default function UserAction() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginAction, setShowLoginAction] = useState(false);
  const [username, setUsername] = useState("게스트 사용자");

  const handleLogout = async () => {
    const session = await requestLogout();
    setIsLoggedIn(session.isLoggedIn);
    setUsername(session.username);
    setShowLoginAction(false);
  };

  const handleLoginComplete = (nextUsername: string) => {
    setIsLoggedIn(true);
    setUsername(nextUsername);
    setShowLoginAction(false);
  };

  return (
    <>
      <button
        className="header-icon-button"
        type="button"
        aria-label="유저"
        aria-expanded={isOpen}
        aria-controls="user-modal"
        onClick={() => setIsOpen(true)}
      >
        <span className="user-icon" aria-hidden="true" />
      </button>
      {isOpen ? (
        <HeaderModal labelledBy="user-modal-title" onClose={() => setIsOpen(false)}>
          <header className="header-modal-header">
            <h2 id="user-modal-title">내 정보</h2>
            <button type="button" aria-label="유저 모달 닫기" onClick={() => setIsOpen(false)}>
              ×
            </button>
          </header>
          <div className="header-modal-content">
            <strong>{username}</strong>
            <span>
              {isLoggedIn
                ? "로그아웃하면 현재 기기의 사용자 세션이 종료됩니다."
                : "로그인하면 주문, 북마크, 리뷰를 이어서 관리할 수 있어요."}
            </span>
            <div className="modal-action-row">
              <button type="button" onClick={() => setShowLoginAction(true)} aria-label="로그인 요청">
                <span className="login-action-icon" aria-hidden="true" />
                로그인
              </button>
              <button type="button" onClick={handleLogout} aria-label="로그아웃 요청" disabled={!isLoggedIn}>
                <span className="logout-action-icon" aria-hidden="true" />
                로그아웃
              </button>
            </div>
            {showLoginAction && !isLoggedIn ? <LoginAction onLoginComplete={handleLoginComplete} /> : null}
          </div>
        </HeaderModal>
      ) : null}
    </>
  );
}
