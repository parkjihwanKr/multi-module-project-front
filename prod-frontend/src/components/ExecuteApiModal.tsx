import closeIcon from "../asset/icon/common/close.svg";
import warningIcon from "../asset/icon/common/warning.svg";
import HeaderModal from "./header/HeaderModal";

type ExecuteApiModalProps = {
  title: string;
  message: string;
  state: "pending" | "error";
  requestId?: string;
  onRetry?: () => void;
  onClose?: () => void;
};

/** 접수된 API 작업의 진행 상태와 조회 실패를 표시하는 공통 모달이다. */
export default function ExecuteApiModal({
  title,
  message,
  state,
  requestId,
  onRetry,
  onClose,
}: ExecuteApiModalProps) {
  return (
    <HeaderModal className="execute-api-modal" labelledBy="execute-api-modal-title" onClose={onClose ?? (() => undefined)}>
      <header className="header-modal-header">
        <h2 id="execute-api-modal-title">{title}</h2>
        {onClose ? <button type="button" aria-label={`${title} 닫기`} onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button> : null}
      </header>
      <div className="header-modal-content">
        {state === "pending" ? <span className="execute-api-modal-spinner" aria-hidden="true" />
          : <img className="execute-api-modal-warning" src={warningIcon} alt="" aria-hidden="true" />}
        <p role={state === "error" ? "alert" : "status"}>{message}</p>
        {requestId ? <small>접수 번호: {requestId}</small> : null}
        {state === "error" && onRetry ? <div className="modal-action-row">
          <button type="button" onClick={onRetry}>상태 다시 확인</button>
        </div> : null}
      </div>
    </HeaderModal>
  );
}
