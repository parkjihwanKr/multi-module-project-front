import { formatCartPrice } from "./formatCartPrice";

type CartSummaryProps = {
  totalPrice: number;
  totalQuantity: number;
  onOpenPayment: () => void;
};

export default function CartSummary({ totalPrice, totalQuantity, onOpenPayment }: CartSummaryProps) {
  return (
    <aside className="cart-summary" aria-label="장바구니 결제 요약">
      <h2>결제 요약</h2>
      <dl>
        <div>
          <dt>상품 수량</dt>
          <dd>{totalQuantity}개</dd>
        </div>
        <div>
          <dt>상품 금액</dt>
          <dd>{formatCartPrice(totalPrice)}</dd>
        </div>
        <div>
          <dt>배송비</dt>
          <dd>무료</dd>
        </div>
      </dl>
      <div className="cart-summary-total">
        <span>예상 결제 금액</span>
        <strong>{formatCartPrice(totalPrice)}</strong>
      </div>
      <button type="button" onClick={onOpenPayment} disabled={totalQuantity === 0}>
        주문하기
      </button>
    </aside>
  );
}
