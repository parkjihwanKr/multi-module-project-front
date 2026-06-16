import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import kakaoPayIcon from "../../../asset/icon/payment/kakaopay48.png";
import naverPayIcon from "../../../asset/icon/payment/naverpay.svg";
import tossPaymentIcon from "../../../asset/icon/payment/tosspayment862.png";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import SiteLayout from "../../../components/SiteLayout";
import { getCartItems } from "../../cart/api/getCartItems";
import type { CartItem } from "../../cart/types";
import { getProductDetail } from "../../products/api/productDetails";

type CheckoutItem = {
  id: string;
  name: string;
  option: string;
  price: number;
  quantity: number;
};

const paymentMethods = [
  { id: "TOSS", label: "토스페이먼츠", icon: tossPaymentIcon, className: "is-toss" },
  { id: "NAVER", label: "네이버페이", icon: naverPayIcon, className: "is-naver" },
  { id: "KAKAO", label: "카카오페이", icon: kakaoPayIcon, className: "is-kakao" },
];

const deliveryMessageOptions: CommerceSelectOption[] = [
  { label: "배송 요청사항을 선택해 주세요.", value: "" },
  { label: "문 앞에 놓아주세요.", value: "door" },
  { label: "배송 전 연락해 주세요.", value: "call" },
];

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const [items, setItems] = useState<CheckoutItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("TOSS");
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const [orderMessage, setOrderMessage] = useState("");
  const productId = searchParams.get("productId");
  const quantity = Math.max(1, Number(searchParams.get("quantity")) || 1);

  useEffect(() => {
    const loadItems = async () => {
      if (productId) {
        const product = await getProductDetail(productId);
        setItems(product ? [{ id: product.id, name: product.title, option: product.tag, price: product.price, quantity }] : []);
      } else {
        const cartItems = await getCartItems();
        setItems(cartItems.slice(0, 6).map(toCheckoutItem));
      }
      setIsLoading(false);
    };
    void loadItems();
  }, [productId, quantity]);

  const productAmount = useMemo(() => items.reduce((total, item) => total + item.price * item.quantity, 0), [items]);
  const shippingFee = productAmount >= 30000 || productAmount === 0 ? 0 : 3000;
  const totalAmount = productAmount + shippingFee;

  return (
    <SiteLayout>
      <section className="checkout-page" aria-labelledby="checkout-title">
        <header className="checkout-title-row">
          <div>
            <span>CHECKOUT</span>
            <h1 id="checkout-title">주문서</h1>
            <p>배송 정보와 주문 상품을 확인한 후 결제를 진행해 주세요.</p>
          </div>
        </header>

        <div className="checkout-layout">
          <div className="checkout-main">
            <section className="checkout-card">
              <div className="checkout-section-title">
                <h2>배송 정보</h2>
                <button type="button">배송지 변경</button>
              </div>
              <div className="checkout-address">
                <strong>
                  홍길동<em>기본 배송지</em>
                </strong>
                <p>010-12**-56**</p>
                <p>서울특별시 강남구 테헤란로 *** 밈커머스 빌딩</p>
              </div>
              <CommerceSelect ariaLabel="배송 요청사항" options={deliveryMessageOptions} value={deliveryMessage} onChange={setDeliveryMessage} />
            </section>

            <section className="checkout-card">
              <div className="checkout-section-title">
                <h2>주문 상품</h2>
                <span>{items.length}종</span>
              </div>
              {isLoading ? <p>주문 상품을 불러오고 있습니다.</p> : null}
              <div className="checkout-items">
                {items.map((item) => (
                  <article key={item.id}>
                    <span className="checkout-item-thumb">{item.name.slice(0, 1)}</span>
                    <div>
                      <strong>{item.name}</strong>
                      <small>
                        {item.option} · 수량 {item.quantity}개
                      </small>
                    </div>
                    <b>{(item.price * item.quantity).toLocaleString("ko-KR")}원</b>
                  </article>
                ))}
              </div>
            </section>

            <section className="checkout-card">
              <div className="checkout-section-title">
                <h2>결제 수단</h2>
              </div>
              <div className="checkout-payment-methods">
                {paymentMethods.map((method) => (
                  <button
                    className={`${method.className}${paymentMethod === method.id ? " is-active" : ""}`}
                    type="button"
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id)}
                  >
                    <span>
                      <img src={method.icon} alt="" aria-hidden="true" />
                    </span>
                    <strong>{method.label}</strong>
                  </button>
                ))}
              </div>
            </section>
          </div>

          <aside className="checkout-summary">
            <h2>최종 결제 금액</h2>
            <dl>
              <div>
                <dt>상품 금액</dt>
                <dd>{productAmount.toLocaleString("ko-KR")}원</dd>
              </div>
              <div>
                <dt>배송비</dt>
                <dd>{shippingFee ? `${shippingFee.toLocaleString("ko-KR")}원` : "무료"}</dd>
              </div>
              <div>
                <dt>쿠폰 할인</dt>
                <dd>- 0원</dd>
              </div>
            </dl>
            <div className="checkout-summary-total">
              <span>총 결제 금액</span>
              <strong>{totalAmount.toLocaleString("ko-KR")}원</strong>
            </div>
            <label>
              <input type="checkbox" /> 주문 내용을 확인했으며 결제에 동의합니다.
            </label>
            <button type="button" disabled={items.length === 0} onClick={() => setOrderMessage(`${paymentMethod} 결제 준비가 완료되었습니다.`)}>
              {totalAmount.toLocaleString("ko-KR")}원 결제하기
            </button>
            {orderMessage ? <p role="status">{orderMessage}</p> : null}
          </aside>
        </div>
      </section>
    </SiteLayout>
  );
}

function toCheckoutItem(item: CartItem): CheckoutItem {
  return { id: item.id, name: item.name, option: item.option, price: item.price, quantity: item.quantity };
}
