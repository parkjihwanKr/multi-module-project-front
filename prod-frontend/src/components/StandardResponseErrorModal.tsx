import { useEffect, useState } from "react";
import closeIcon from "../asset/icon/common/close.svg";
import HeaderModal from "./header/HeaderModal";

type ErrorListener = (message: string) => void;

const errorListeners = new Set<ErrorListener>();
let activeMessage: string | null = null;

export function showStandardResponseError(message: string) {
  activeMessage = message;
  errorListeners.forEach((listener) => listener(message));
}

export default function StandardResponseErrorModal() {
  const [message, setMessage] = useState<string | null>(activeMessage);

  const close = () => {
    activeMessage = null;
    setMessage(null);
  };

  useEffect(() => {
    const listener: ErrorListener = (nextMessage) => setMessage(nextMessage);
    errorListeners.add(listener);
    if (activeMessage) {
      setMessage(activeMessage);
    }
    return () => {
      errorListeners.delete(listener);
    };
  }, []);

  if (!message) {
    return null;
  }

  return (
    <HeaderModal labelledBy="standard-response-error-title" onClose={close}>
      <section className="standard-response-error-modal">
        <div className="header-modal-header">
          <h2 id="standard-response-error-title">요청을 처리할 수 없습니다</h2>
          <button type="button" aria-label="오류 안내 닫기" onClick={close}>
            <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
          </button>
        </div>
        <div className="header-modal-content">
          <p className="modal-center-message">{message}</p>
          <div className="modal-action-row">
            <button type="button" onClick={close}>확인</button>
          </div>
        </div>
      </section>
    </HeaderModal>
  );
}
