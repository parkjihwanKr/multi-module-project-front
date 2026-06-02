import { Link } from "react-router-dom";
import closeIcon from "../../asset/icon/common/close.svg";
import { menuItems } from "../../features/navigation/constants/menuItems";
import HeaderModal from "./HeaderModal";
import { useMenuAction } from "../hooks/useMenuAction";

export default function MenuAction() {
  const {
    closeLogoutModal,
    handleLogoutConfirm,
    handleLogoutMenuClick,
    isMenuOpen,
    logoutModalState,
    logoutModalTitle,
    notReadyOpen,
    setIsMenuOpen,
    setNotReadyOpen,
  } = useMenuAction();

  return (
    <div className="menu-wrap">
      <button
        className="header-icon-button menu-button"
        type="button"
        aria-label="메뉴"
        aria-expanded={isMenuOpen}
        aria-controls="main-menu"
        onClick={() => setIsMenuOpen((current) => !current)}
      >
        <span className="menu-icon" aria-hidden="true" />
      </button>
      {isMenuOpen ? (
        <nav id="main-menu" className="menu-panel" aria-label="사용자 메뉴">
          {menuItems.map((item) =>
            item.path === "/logout" ? (
              <button type="button" key={item.path} onClick={() => void handleLogoutMenuClick()}>
                {item.label}
              </button>
            ) : item.path === "/coupons" || item.path === "/reviews" ? (
              <button
                type="button"
                key={item.path}
                onClick={() => {
                  setIsMenuOpen(false);
                  setNotReadyOpen(true);
                }}
              >
                {item.label}
              </button>
            ) : (
              <Link to={item.path} key={item.path} onClick={() => setIsMenuOpen(false)}>
                {item.label}
              </Link>
            ),
          )}
        </nav>
      ) : null}

      {logoutModalState !== "closed" ? (
        <HeaderModal labelledBy="logout-modal-title" onClose={closeLogoutModal}>
          <header className="header-modal-header">
            <h2 id="logout-modal-title">{logoutModalTitle}</h2>
            <button type="button" aria-label="로그 아웃 모달 닫기" onClick={closeLogoutModal}>
              <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
            </button>
          </header>
          <div className="header-modal-content">
            {logoutModalState === "checking" ? <span>로그인 상태를 확인하고 있습니다.</span> : null}
            {logoutModalState === "confirm" ? (
              <>
                <span>로그 아웃을 하시겠습니까?</span>
                <div className="modal-action-row">
                  <button type="button" onClick={() => void handleLogoutConfirm()}>
                    확인
                  </button>
                  <button type="button" onClick={closeLogoutModal}>
                    취소
                  </button>
                </div>
              </>
            ) : null}
            {logoutModalState === "notLoggedIn" ? (
              <span className="modal-center-message">현재 로그인 되지 않은 상태입니다.</span>
            ) : null}
            {logoutModalState === "error" ? (
              <p className="header-modal-error">로그 아웃에 실패했습니다. 잠시 후 다시 시도해 주세요.</p>
            ) : null}
          </div>
        </HeaderModal>
      ) : null}

      {notReadyOpen ? (
        <HeaderModal labelledBy="not-ready-modal-title" onClose={() => setNotReadyOpen(false)}>
          <header className="header-modal-header">
            <h2 id="not-ready-modal-title">안내</h2>
            <button type="button" aria-label="미구현 안내 모달 닫기" onClick={() => setNotReadyOpen(false)}>
              <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
            </button>
          </header>
          <div className="header-modal-content">
            <span className="modal-center-message">아직 미구현된 기능입니다.</span>
          </div>
        </HeaderModal>
      ) : null}
    </div>
  );
}
