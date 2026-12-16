import { formatCartPrice } from "./formatCartPrice";
import SummaryPanel from "../../../components/SummaryPanel";

type CartSummaryProps = {
  totalPrice: number;
  totalQuantity: number;
  onOpenPayment: () => void;
};

export default function CartSummary({ totalPrice, totalQuantity, onOpenPayment }: CartSummaryProps) {
  const finalPrice = totalPrice;

  return (
    <SummaryPanel as="aside" title="주문 요약" className="cart-summary" ariaLabel="장바구니 결제 요약">
      <dl>
        <div>
          <dt>상품 금액 ({totalQuantity}개)</dt>
          <dd>{formatCartPrice(totalPrice)}</dd>
        </div>
        <div>
          <dt>배송비</dt>
          <dd>무료</dd>
        </div>
        <div>
          <dt>적립 예정 포인트</dt>
          <dd>0P</dd>
        </div>
      </dl>
      <div className="cart-summary-total">
        <span>총 결제 금액</span>
        <strong>{formatCartPrice(finalPrice)}</strong>
      </div>
      <button type="button" onClick={onOpenPayment} disabled={totalQuantity === 0}>
        주문하기
      </button>
    </SummaryPanel>
  );
}
