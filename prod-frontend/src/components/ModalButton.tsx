import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type ModalButtonProps = {
  children: ReactNode;
  className?: string;
  color?: "brown" | "white" | "red";
  disabled?: boolean;
  onClick?: () => void;
  to?: string;
};

export default function ModalButton({
  children,
  className = "",
  color = "brown",
  disabled = false,
  onClick,
  to,
}: ModalButtonProps) {
  const classes = `modal-button modal-button--${color}${className ? ` ${className}` : ""}`;

  if (to) {
    return <Link className={classes} to={to} onClick={onClick} aria-disabled={disabled}>{children}</Link>;
  }

  return <button className={classes} type="button" onClick={onClick} disabled={disabled}>{children}</button>;
}
