import { useEffect, useState } from "react";
import closeIcon from "../asset/icon/common/close.svg";
import warningIcon from "../asset/icon/common/warning.svg";
import HeaderModal from "./header/HeaderModal";

export type StandardResponseError = {
  code: string | null;
  message: string;
  status: 400 | 403 | 404 | 429 | 500;
};

type ErrorListener = (error: StandardResponseError) => void;

const errorListeners = new Set<ErrorListener>();
let activeError: StandardResponseError | null = null;

export function showStandardResponseError(error: StandardResponseError) {
  activeError = error;
  errorListeners.forEach((listener) => listener(error));
}

export default function StandardResponseErrorModal() {
  const [error, setError] = useState<StandardResponseError | null>(activeError);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const close = () => {
    activeError = null;
    setError(null);
    setIsDetailOpen(false);
  };

  useEffect(() => {
    const listener: ErrorListener = (nextError) => {
      setError(nextError);
      setIsDetailOpen(false);
    };
    errorListeners.add(listener);
    if (activeError) {
      setError(activeError);
    }
    return () => {
      errorListeners.delete(listener);
    };
  }, []);

  if (!error) {
    return null;
  }

  return (
    <HeaderModal labelledBy="standard-response-error-title" onClose={close}>
      <section className="standard-response-error-modal">
        <div className="header-modal-header">
          <h2 id="standard-response-error-title" className="sr-only">경고</h2>
          <button type="button" aria-label="오류 안내 닫기" onClick={close}>
            <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
          </button>
        </div>
        <div className="header-modal-content">
          <img className="standard-response-error-icon" src={warningIcon} alt="" aria-hidden="true" />
          <h3>{getWarningTitle(error.status)}</h3>
          {error.code ? (
            <button
              className="standard-response-error-code"
              type="button"
              aria-expanded={isDetailOpen}
              onClick={() => setIsDetailOpen((current) => !current)}
            >
              상세 에러 코드: {error.code}
            </button>
          ) : (
            <p className="standard-response-error-code is-empty">상세 에러 코드가 없습니다.</p>
          )}
          {isDetailOpen || !error.code || error.code === "VALID-ERROR" || error.status === 404 ? (
            <p className="standard-response-error-message">{error.message}</p>
          ) : null}
          <div className="modal-action-row">
            <button type="button" onClick={close}>확인</button>
          </div>
        </div>
      </section>
    </HeaderModal>
  );
}

function getWarningTitle(status: StandardResponseError["status"]) {
  switch (status) {
    case 400:
      return "입력 정보를 확인해 주세요";
    case 403:
      return "접근 권한이 없습니다";
    case 404:
      return "해당하는 도메인을 찾을 수 없습니다.";
    case 429:
      return "요청이 너무 많습니다";
    case 500:
      return "요청 처리 중 문제가 발생했습니다";
  }
}

