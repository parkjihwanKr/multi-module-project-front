import { useEffect, useState } from "react";
import closeIcon from "../asset/icon/common/close.svg";
import successIcon from "../asset/icon/common/success.svg";
import HeaderModal from "./header/HeaderModal";

const defaultSuccessMessage = "요청이 성공적으로 처리되었습니다";

type SuccessPayload = {
  message: string;
  onClose?: () => void | Promise<void>;
};
type SuccessListener = (payload: SuccessPayload) => void;

const successListeners = new Set<SuccessListener>();
let activeSuccess: SuccessPayload | null = null;

export function showStandardResponseSuccess(
  message = defaultSuccessMessage,
  onClose?: () => void | Promise<void>,
) {
  activeSuccess = { message, onClose };
  successListeners.forEach((listener) => listener(activeSuccess!));
}

export default function StandardResponseSuccessModal() {
  const [success, setSuccess] = useState<SuccessPayload | null>(activeSuccess);

  const close = () => {
    const onClose = success?.onClose;
    activeSuccess = null;
    setSuccess(null);
    void onClose?.();
  };

  useEffect(() => {
    const listener: SuccessListener = (nextSuccess) => setSuccess(nextSuccess);
    successListeners.add(listener);
    if (activeSuccess) setSuccess(activeSuccess);
    return () => {
      successListeners.delete(listener);
    };
  }, []);

  if (!success) return null;

  return (
    <HeaderModal labelledBy="standard-response-success-title" onClose={close}>
      <section className="standard-response-success-modal">
        <div className="header-modal-header">
          <h2 id="standard-response-success-title" className="sr-only">요청 성공</h2>
          <button type="button" aria-label="성공 안내 닫기" onClick={close}>
            <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
          </button>
        </div>
        <div className="header-modal-content">
          <img className="standard-response-success-icon" src={successIcon} alt="" aria-hidden="true" />
          <h3>{success.message}</h3>
          <div className="modal-action-row">
            <button type="button" onClick={close}>확인</button>
          </div>
        </div>
      </section>
    </HeaderModal>
  );
}
