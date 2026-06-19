import { type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useHeaderModal } from "../hooks/useHeaderModal";

type HeaderModalProps = {
  children: ReactNode;
  labelledBy: string;
  onClose: () => void;
};

export default function HeaderModal({ children, labelledBy, onClose }: HeaderModalProps) {
  useHeaderModal(onClose);

  return createPortal(
    <div className="header-modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="auth-shell auth-shell-modal header-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </section>
    </div>,
    document.body,
  );
}
