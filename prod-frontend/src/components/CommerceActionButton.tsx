import { Link } from "react-router-dom";
import type { ReactNode } from "react";

type CommerceActionButtonProps = {
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  to?: string;
  type?: "button" | "submit";
  variant?: "default" | "primary" | "danger";
  onClick?: () => void;
};

export default function CommerceActionButton({
  children,
  className = "",
  disabled = false,
  to,
  type = "button",
  variant = "default",
  onClick,
}: CommerceActionButtonProps) {
  const classNames = `commerce-action-button is-${variant}${className ? ` ${className}` : ""}`;

  if (to) {
    return (
      <Link className={classNames} to={to} aria-disabled={disabled}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classNames} type={type} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}
