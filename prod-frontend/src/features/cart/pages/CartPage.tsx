import { useEffect, useMemo, useState } from "react";
import SiteLayout from "../../../components/SiteLayout";
import { getCartItems } from "../api/getCartItems";
import type { CartItem } from "../types";

const formatPrice = (price: number) => `${price.toLocaleString("ko-KR")}원`;

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    void getCartItems().then(setCartItems);
  }, []);

  const totalQuantity = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems],
  );

  const totalPrice = useMemo(
    () => cartItems.reduce((total, item) => total + item.price * item.quantity, 0),
    [cartItems],
  );

  return (
    <SiteLayout>
      <section className="cart-page" aria-labelledby="cart-page-title">
        <header className="cart-page-header">
          <div>
            <h1 id="cart-page-title">장바구니</h1>
            <p>구매하려고 담아둔 밈 상품을 한 번에 확인해보세요.</p>
          </div>
          <strong>{totalQuantity}개 상품</strong>
        </header>

        <div className="cart-page-layout">
          <ul className="cart-page-list">
            {cartItems.map((item) => (
              <li key={item.id}>
                <div className="cart-page-thumb" aria-hidden="true">
                  {item.name.slice(0, 1)}
                </div>
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.option}</span>
                </div>
                <p>{item.quantity}개</p>
                <b>{formatPrice(item.price * item.quantity)}</b>
              </li>
            ))}
          </ul>

          <aside className="cart-summary" aria-label="장바구니 결제 요약">
            <h2>결제 요약</h2>
            <dl>
              <div>
                <dt>상품 수량</dt>
                <dd>{totalQuantity}개</dd>
              </div>
              <div>
                <dt>상품 금액</dt>
                <dd>{formatPrice(totalPrice)}</dd>
              </div>
              <div>
                <dt>배송비</dt>
                <dd>무료</dd>
              </div>
            </dl>
            <div className="cart-summary-total">
              <span>예상 결제 금액</span>
              <strong>{formatPrice(totalPrice)}</strong>
            </div>
            <button type="button">주문하기</button>
          </aside>
        </div>
      </section>
    </SiteLayout>
  );
}
