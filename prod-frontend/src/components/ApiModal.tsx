import { type ReactNode } from "react";
import closeIcon from "../asset/icon/common/close.svg";
import ConfirmActionButtons from "./ConfirmActionButtons";
import HeaderModal from "./header/HeaderModal";

type ApiModalProps = {
  actionLabel: string;
  cancelLabel?: string;
  children: ReactNode;
  confirmDisabled?: boolean;
  errorMessage?: string;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
};

/** API 요청 전 확인·진행·오류 표시에 사용하는 표준 모달이다. */
export default function ApiModal({
  actionLabel,
  cancelLabel = "취소",
  children,
  confirmDisabled = false,
  errorMessage,
  isSubmitting,
  onCancel,
  onConfirm,
  title,
}: ApiModalProps) {
  const titleId = `api-modal-${title.replaceAll(/\s+/g, "-")}`;

  return (
    <HeaderModal className="api-modal" labelledBy={titleId} onClose={onCancel}>
      <header className="header-modal-header">
        <h2 id={titleId}>{title}</h2>
        <button type="button" aria-label={`${title} 닫기`} onClick={onCancel} disabled={isSubmitting}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      <div className="header-modal-content">
        {children}
        {errorMessage ? <p className="api-modal-error" role="alert">{errorMessage}</p> : null}
        <ConfirmActionButtons
          cancelDisabled={isSubmitting}
          cancelLabel={cancelLabel}
          confirmDisabled={isSubmitting || confirmDisabled}
          confirmLabel={isSubmitting ? "처리 중" : actionLabel}
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
      </div>
    </HeaderModal>
  );
}
