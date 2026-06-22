import closeIcon from "../../asset/icon/common/close.svg";
import HeaderModal from "./HeaderModal";
import LoginAction from "./LoginAction";
import { useUserAction } from "../hooks/useUserAction";

export default function UserAction() {
  const {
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
  } = useUserAction();

  return (
    <>
      <button
        className="header-icon-button"
        type="button"
        aria-label="사용자"
        aria-expanded={isOpen}
        aria-controls="user-modal"
        onClick={() => void handleOpen()}
      >
        <span className="user-icon" aria-hidden="true" />
      </button>
      {isOpen ? (
        <HeaderModal labelledBy="user-modal-title" onClose={() => setIsOpen(false)}>
          <header className="header-modal-header">
            <h2 id="user-modal-title">회원 정보</h2>
            <button type="button" aria-label="사용자 모달 닫기" onClick={() => setIsOpen(false)}>
              <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
            </button>
          </header>
          <div className="header-modal-content">
            <strong className="user-session-name">{isCheckingSession ? "로그인 상태 확인 중" : username}</strong>
            <span>
              {isCheckingSession
                ? "사용자 정보를 불러오고 있습니다."
                : isLoggedIn
                ? "로그아웃하면 현재 기기의 사용자 세션이 종료됩니다."
                : "로그인하면 주문, 장바구니를 이어서 관리할 수 있습니다."}
            </span>
            <div className="modal-action-row">
              <button
                type="button"
                onClick={() => setShowLoginAction(true)}
                aria-label="로그인 요청"
                disabled={isCheckingSession || isLoggedIn}
              >
                <span className="login-action-icon" aria-hidden="true" />
                로그인
              </button>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="로그아웃 요청"
                disabled={isCheckingSession || !isLoggedIn}
              >
                <span className="logout-action-icon" aria-hidden="true" />
                로그아웃
              </button>
            </div>
            {errorMessage ? <p className="header-modal-error">{errorMessage}</p> : null}
            {showLoginAction && !isLoggedIn ? <LoginAction onProviderLogin={handleProviderLogin} /> : null}
          </div>
        </HeaderModal>
      ) : null}
    </>
  );
}
