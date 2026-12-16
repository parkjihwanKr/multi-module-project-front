import { useNavigate } from "react-router-dom";
import CommentStyleModal from "../CommentStyleModal";
import { useUserAction } from "../hooks/useUserAction";

export default function UserAction() {
  const {
    errorMessage,
    handleLogout,
    handleOpen,
    isCheckingSession,
    isLoggedIn,
    isOpen,
    setIsOpen,
    username,
  } = useUserAction();
  const navigate = useNavigate();

  return (
    <>
      <button
        className="header-icon-button"
        type="button"
        aria-label="사용자 메뉴"
        aria-expanded={isOpen}
        aria-controls="user-modal"
        onClick={() => void handleOpen()}
      >
        <span className="user-icon" aria-hidden="true" />
      </button>
      {isOpen ? (
        <CommentStyleModal
          author={isCheckingSession ? "로그인 상태 확인 중" : username}
          labelledBy="user-modal-title"
          metadata={isLoggedIn ? "로그인됨" : "로그인 필요"}
          onClose={() => setIsOpen(false)}
          title="회원 정보"
          footer={
            <div className="modal-action-row">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  navigate("/login");
                }}
                aria-label="로그인 페이지로 이동"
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
          }
        >
          {errorMessage ? <p className="header-modal-error">{errorMessage}</p> : null}
        </CommentStyleModal>
      ) : null}
    </>
  );
}
