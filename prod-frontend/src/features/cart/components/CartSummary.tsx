import { formatCartPrice } from "./formatCartPrice";
import cartCat from "../../../asset/logo/cart-cat.png";

type CartSummaryProps = {
  totalPrice: number;
  totalQuantity: number;
  onOpenPayment: () => void;
};

export default function CartSummary({ totalPrice, totalQuantity, onOpenPayment }: CartSummaryProps) {
  const discount = totalQuantity ? 2000 : 0;
  const finalPrice = Math.max(0, totalPrice - discount);

  return (
    <aside className="cart-summary" aria-label="장바구니 결제 요약">
      <header className="cart-summary-header">
        <h2>주문 요약</h2>
        <img src={cartCat} alt="" aria-hidden="true" />
      </header>
      <dl>
        <div>
          <dt>상품 금액 ({totalQuantity}개)</dt>
          <dd>{formatCartPrice(totalPrice)}</dd>
        </div>
        <div className="cart-summary-discount">
          <dt>상품 할인</dt>
          <dd>-{formatCartPrice(discount)}</dd>
        </div>
        <div>
          <dt>배송비</dt>
          <dd>무료</dd>
        </div>
      </dl>
      <div className="cart-summary-point"><span>적립 예정 포인트</span><strong>{Math.floor(finalPrice * 0.01).toLocaleString("ko-KR")}P</strong></div>
      <div className="cart-summary-total">
        <span>총 결제 금액</span>
        <strong>{formatCartPrice(finalPrice)}</strong>
      </div>
      <button type="button" onClick={onOpenPayment} disabled={totalQuantity === 0}>
        주문하기
      </button>
      <section className="cart-summary-benefits">
        <strong>쿠폰 &amp; 포인트</strong>
        <p>사용 가능한 쿠폰 <b>2장</b></p>
        <p>보유 포인트 <b>2,345P</b></p>
      </section>
      <section className="cart-summary-safe">
        <strong>안전한 쇼핑</strong>
        <p>MemeCommerce는 안전거래를 위해 최신 보안 시스템을 적용하고 있습니다.</p>
      </section>
    </aside>
  );
}
