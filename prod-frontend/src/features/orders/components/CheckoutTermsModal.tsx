import { useState } from "react";
import closeIcon from "../../../asset/icon/common/close.svg";
import Checkbox from "../../../components/Checkbox";
import HeaderModal from "../../../components/header/HeaderModal";
import type { PrepareOrderItem } from "../api/prepareOrder";
import { formatOrderAmount } from "../utils/orderAmount";

type CheckoutTermsItem = {
  id: string;
  name: string;
  targetType: PrepareOrderItem["targetType"];
  price: number;
  quantity: number;
  sellerDisplayName?: string;
  options?: string;
};

type CheckoutTermsModalProps = {
  items: CheckoutTermsItem[];
  totalAmount: number;
  onClose: () => void;
  onConfirm: () => void;
};

const itemTypeLabels = { PRODUCT: "일반 상품", EMOJI: "이모지", MEME_EMOJI: "밈모지" };

export default function CheckoutTermsModal({ items, totalAmount, onClose, onConfirm }: CheckoutTermsModalProps) {
  const [isAgreed, setIsAgreed] = useState(false);
  const hasPhysicalItem = items.some((item) => item.targetType === "PRODUCT");
  const hasDigitalItem = items.some((item) => item.targetType !== "PRODUCT");

  return (
    <HeaderModal labelledBy="checkout-terms-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="checkout-terms-title">결제 전 거래조건 확인</h2>
        <button type="button" aria-label="거래조건 확인 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" />
        </button>
      </header>
      <div className="header-modal-content checkout-terms-content">
        <ul aria-label="주문 품목">
          {items.map((item) => (
            <li key={item.id}>
              <b>{item.name}</b>
              {item.sellerDisplayName && item.sellerDisplayName !== "-" ? <span>판매자 표시명 {item.sellerDisplayName}</span> : null}
              <span>{[itemTypeLabels[item.targetType], item.options, `${item.quantity}개`, `${formatOrderAmount(item.price * item.quantity)}원`].filter(Boolean).join(" · ")}</span>
            </li>
          ))}
        </ul>
        <p className="checkout-summary-total"><b>총 결제 금액</b><strong>{formatOrderAmount(totalAmount)}원</strong></p>
        <p><b>결제 수단</b> 토스페이먼츠 카드 결제</p>
        <section aria-labelledby="checkout-fulfillment-title">
          <h3 id="checkout-fulfillment-title">제공 방법과 시기</h3>
          {hasPhysicalItem ? <p>일반 상품은 결제 후 등록한 배송지로 배송됩니다. 이 화면에서는 배송 예정일을 확인할 수 없습니다.</p> : null}
          {hasDigitalItem ? <p>이모지·밈모지는 결제 후 이용권이 발급되면 사용할 수 있습니다.</p> : null}
        </section>
        <section aria-labelledby="checkout-refund-title">
          <h3 id="checkout-refund-title">취소 및 환불</h3>
          <p>청약철회는 원칙적으로 계약 내용을 받은 날부터 7일 이내에 할 수 있습니다. 공급이 그보다 늦으면 상품을 받거나 제공이 시작된 날부터 7일입니다.</p>
          <p>취소·환불은 주문 내역을 확인한 뒤 해당 주문 또는 고객센터를 통해 문의해 주세요. 거래 유형과 공급 상태에 따른 상세 조건은 <a href="https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1031805833" target="_blank" rel="noreferrer">전자상거래법 제17조</a>에서 확인할 수 있습니다.</p>
        </section>
        <label className="checkout-terms-agreement">
          <Checkbox checked={isAgreed} onChange={(event) => setIsAgreed(event.target.checked)} />
          <b>위 거래조건을 확인했으며 결제에 동의합니다.</b>
        </label>
        <div className="modal-action-row">
          <button type="button" className="checkout-terms-back" onClick={onClose}>돌아가기</button>
          <button type="button" className="checkout-modal-confirm" disabled={!isAgreed} onClick={onConfirm}>결제 계속하기</button>
        </div>
      </div>
    </HeaderModal>
  );
}
