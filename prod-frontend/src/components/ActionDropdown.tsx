import type { ReactNode } from "react";

export type ActionDropdownItem = {
  icon?: string;
  key: string;
  label: string;
  onClick: () => void;
};

export default function ActionDropdown({
  children,
  items,
}: {
  children?: ReactNode;
  items: ActionDropdownItem[];
}) {
  return (
    <div className="commerce-action-dropdown" role="menu">
      {items.map((item) => (
        <button className="commerce-action-dropdown-item" key={item.key} type="button" role="menuitem" onClick={item.onClick}>
          {item.icon ? <img src={item.icon} alt="" aria-hidden="true" /> : null}
          <span>{item.label}</span>
        </button>
      ))}
      {children}
    </div>
  );
}
