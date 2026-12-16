import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import closeIcon from "../../asset/icon/common/close.svg";
import HeaderModal from "./HeaderModal";

type ActionSummaryModalProps = {
  children: ReactNode;
  className: string;
  closeLabel: string;
  description: string;
  eyebrow: string;
  onClose: () => void;
  title: string;
  titleId: string;
  viewAllTo: string;
};

export default function ActionSummaryModal({
  children,
  className,
  closeLabel,
  description,
  eyebrow,
  onClose,
  title,
  titleId,
  viewAllTo,
}: ActionSummaryModalProps) {
  return (
    <HeaderModal className={`action-summary-modal ${className}`} labelledBy={titleId} onClose={onClose}>
      <header className="action-modal-header action-summary-heading">
        <Link className="action-summary-view-all" to={viewAllTo} onClick={onClose}>전체 보기</Link>
        <div className="action-modal-title">
          <span className="action-modal-eyebrow">{eyebrow}</span>
          <h2 id={titleId}>{title}</h2>
          <p>{description}</p>
        </div>
        <button className="action-modal-close action-summary-close" type="button" aria-label={closeLabel} onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      {children}
    </HeaderModal>
  );
}
