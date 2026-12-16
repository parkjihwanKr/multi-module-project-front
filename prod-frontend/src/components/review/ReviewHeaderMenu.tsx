import { useState } from "react";
import menuVerticalDotsIcon from "../../asset/icon/common/menu-vertical-dots.svg";

export type ReviewHeaderMenuItem<T extends string> = {
  value: T;
  label: string;
};

type Props<T extends string> = {
  ariaLabel: string;
  items: ReviewHeaderMenuItem<T>[];
  onSelect: (value: T) => void;
};

export default function ReviewHeaderMenu<T extends string>({ ariaLabel, items, onSelect }: Props<T>) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="review-header-menu">
      <button
        className="review-header-menu-toggle"
        type="button"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <img src={menuVerticalDotsIcon} alt="" aria-hidden="true" />
      </button>
      {isOpen ? (
        <div className="review-header-menu-list" role="menu">
          {items.map((item) => (
            <button
              key={item.value}
              type="button"
              role="menuitem"
              onClick={() => {
                onSelect(item.value);
                setIsOpen(false);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
