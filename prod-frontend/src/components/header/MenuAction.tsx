import { useState } from "react";
import { menuItems } from "../../features/navigation/data/menuItems";

export default function MenuAction() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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
          {menuItems.map((item) => (
            <a href={item.path} key={item.path}>
              {item.label}
            </a>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
