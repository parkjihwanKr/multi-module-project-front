import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

type HeaderModalProps = {
  children: ReactNode;
  labelledBy: string;
  onClose: () => void;
};

export default function HeaderModal({ children, labelledBy, onClose }: HeaderModalProps) {
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return createPortal(
    <div className="header-modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="header-modal"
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
