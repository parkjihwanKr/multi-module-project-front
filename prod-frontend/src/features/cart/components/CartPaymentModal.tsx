import closeIcon from "../../../asset/icon/common/close.svg";
import HeaderModal from "../../../components/header/HeaderModal";
import { paymentProviders } from "../../products/constants/paymentProviders";
import { formatCartPrice } from "./formatCartPrice";

type CartPaymentModalProps = {
  paymentMessage: string;
  totalPrice: number;
  onClose: () => void;
  onMockPayment: () => void;
};

export default function CartPaymentModal({
  paymentMessage,
  totalPrice,
  onClose,
  onMockPayment,
}: CartPaymentModalProps) {
  return (
    <HeaderModal labelledBy="cart-payment-provider-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="cart-payment-provider-title">결제수단 선택</h2>
        <button type="button" aria-label="결제수단 선택 모달 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      <div className="payment-provider-grid">
        {paymentProviders.map((provider) => (
          <button
            type="button"
            key={provider.id}
            disabled={provider.disabled}
            onClick={() => {
              if (provider.id === "TOSS") {
                onMockPayment();
              }
            }}
          >
            <img src={provider.icon} alt="" aria-hidden="true" />
            <span>{provider.label}</span>
            {provider.disabled ? <small>준비중</small> : <small>{formatCartPrice(totalPrice)}</small>}
          </button>
        ))}
      </div>
      {paymentMessage ? <p className="payment-mock-message">{paymentMessage}</p> : null}
    </HeaderModal>
  );
}
