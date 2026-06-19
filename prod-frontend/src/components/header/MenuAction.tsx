import { Link } from "react-router-dom";
import closeIcon from "../../asset/icon/common/close.svg";
import NotImplementedModal from "../NotImplementedModal";
import { menuItems } from "../../features/navigation/constants/menuItems";
import HeaderModal from "./HeaderModal";
import { useMenuAction } from "../hooks/useMenuAction";

export default function MenuAction() {
  const {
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
  } = useMenuAction();

  const visibleMenuItems = menuItems.filter((item) => {
    if (item.path === "/login") return !isLoggedIn;
    if (item.path === "/logout" || item.path === "/mypage") return isLoggedIn;
    if (item.path === "/admin") return isLoggedIn && isAdmin;
    return true;
  });

  return (
    <div className="menu-wrap">
      <button
        className="header-icon-button menu-button"
        type="button"
        aria-label="메뉴"
        aria-expanded={isMenuOpen}
        aria-controls="main-menu"
        onClick={() => void handleMenuToggle()}
      >
        <span className="menu-icon" aria-hidden="true" />
      </button>
      {isMenuOpen ? (
        <nav id="main-menu" className="menu-panel" aria-label="사용자 메뉴">
          {visibleMenuItems.map((item) =>
            item.path === "/logout" ? (
              <button type="button" key={item.path} onClick={() => void handleLogoutMenuClick()}>
                {item.label}
              </button>
            ) : item.path === "/coupons" || item.path === "/reviews" ? (
              <button
                type="button"
                key={item.path}
                onClick={() => {
                  void handleMenuToggle();
                  setNotReadyOpen(true);
                }}
              >
                {item.label}
              </button>
            ) : (
              <Link to={item.path} key={item.path} onClick={() => void handleMenuToggle()}>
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
            <button type="button" aria-label="로그아웃 모달 닫기" onClick={closeLogoutModal}>
              <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
            </button>
          </header>
          <div className="header-modal-content">
            {logoutModalState === "checking" ? <span>로그인 상태를 확인하고 있습니다.</span> : null}
            {logoutModalState === "confirm" ? (
              <>
                <span>로그아웃하시겠습니까?</span>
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
              <span className="modal-center-message">현재 로그인하지 않은 상태입니다.</span>
            ) : null}
            {logoutModalState === "error" ? (
              <p className="header-modal-error">로그아웃에 실패했습니다. 잠시 후 다시 시도해 주세요.</p>
            ) : null}
          </div>
        </HeaderModal>
      ) : null}

      {notReadyOpen ? (
        <NotImplementedModal title="쿠폰 및 리뷰" onClose={() => setNotReadyOpen(false)} />
      ) : null}
    </div>
  );
}
