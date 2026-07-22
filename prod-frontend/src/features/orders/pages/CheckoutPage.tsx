import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import closeIcon from "../../../asset/icon/common/close.svg";
import kakaoPayIcon from "../../../asset/icon/payment/kakaopay48.png";
import naverPayIcon from "../../../asset/icon/payment/naverpay.svg";
import tossPaymentIcon from "../../../asset/icon/payment/tosspayment862.png";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import HeaderModal from "../../../components/header/HeaderModal";
import SiteLayout from "../../../components/SiteLayout";
import { getCartItems } from "../../cart/api/getCartItems";
import type { CartItem } from "../../cart/types";
import { useAuth } from "../../auth/hooks/useAuth";
import { getProductDetail } from "../../products/api/productDetails";
import { getMyInfo } from "../../users/api/getMyInfo";
import { prepareOrder, type PrepareOrderResponse } from "../api/prepareOrder";

type CheckoutItem = { id: string; productId: string; name: string; option: string; price: number; quantity: number };
type ShippingAddress = { recipientName: string; recipientPhoneNumber: string; recipientAddress: string };

const paymentMethods = [
  { id: "TOSS", label: "토스페이먼츠", icon: tossPaymentIcon, className: "is-toss" },
  { id: "NAVER", label: "네이버페이", icon: naverPayIcon, className: "is-naver" },
  { id: "KAKAO", label: "카카오페이", icon: kakaoPayIcon, className: "is-kakao" },
] as const;

const deliveryMessageOptions: CommerceSelectOption[] = [
  { label: "배송 요청사항을 선택해 주세요", value: "" },
  { label: "문 앞에 놓아주세요", value: "door" },
  { label: "배송 전 연락해 주세요", value: "call" },
];

const deliveryMessages: Record<string, string> = { door: "문 앞에 놓아주세요", call: "배송 전 연락해 주세요" };
const defaultAddress: ShippingAddress = { recipientName: "홍길동", recipientPhoneNumber: "010-1234-5678", recipientAddress: "서울특별시 강남구 테헤란로 123 밈커머스 빌딩" };

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const { authStatus, authorize, setUser } = useAuth();
  const [items, setItems] = useState<CheckoutItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("TOSS");
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const [shippingAddress, setShippingAddress] = useState(defaultAddress);
  const [draftAddress, setDraftAddress] = useState(defaultAddress);
  const [useProfileShippingInfo, setUseProfileShippingInfo] = useState(true);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isUnavailableModalOpen, setIsUnavailableModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [preparedOrder, setPreparedOrder] = useState<PrepareOrderResponse | null>(null);
  const productId = searchParams.get("productId");
  const quantity = Math.max(1, Number(searchParams.get("quantity")) || 1);

  useEffect(() => {
    const loadItems = async () => {
      if (productId) {
        const product = await getProductDetail(productId);
        setItems(product ? [{ id: product.id, productId: product.id, name: product.title, option: product.tag, price: product.price, quantity }] : []);
      } else {
        const cartItems = await getCartItems();
        setItems(cartItems.slice(0, 6).map(toCheckoutItem));
      }
      setIsLoading(false);
    };
    void loadItems();
  }, [productId, quantity]);

  useEffect(() => {
    if (authStatus !== "authenticated") return;

    void authorize(getMyInfo).then((myInfo) => {
      const address = {
        recipientName: myInfo.name,
        recipientPhoneNumber: myInfo.phoneNumber,
        recipientAddress: myInfo.address,
      };
      setShippingAddress(address);
      setDraftAddress(address);
      setUseProfileShippingInfo(true);
      setUser(myInfo);
    }).catch(() => undefined);
  }, [authStatus, authorize, setUser]);

  const productAmount = useMemo(() => items.reduce((total, item) => total + item.price * item.quantity, 0), [items]);
  const shippingFee = productAmount >= 30000 || productAmount === 0 ? 0 : 3000;
  const totalAmount = productAmount + shippingFee;

  const handlePaymentMethod = (methodId: string) => {
    if (methodId !== "TOSS") { setIsUnavailableModalOpen(true); return; }
    setPaymentMethod(methodId);
  };

  const saveAddress = () => {
    if (!draftAddress.recipientName.trim() || !draftAddress.recipientPhoneNumber.trim() || !draftAddress.recipientAddress.trim()) return;
    const nextAddress = { recipientName: draftAddress.recipientName.trim(), recipientPhoneNumber: draftAddress.recipientPhoneNumber.trim(), recipientAddress: draftAddress.recipientAddress.trim() };
    const isUnchanged = nextAddress.recipientName === shippingAddress.recipientName
      && nextAddress.recipientPhoneNumber === shippingAddress.recipientPhoneNumber
      && nextAddress.recipientAddress === shippingAddress.recipientAddress;
    setShippingAddress(nextAddress);
    if (!isUnchanged) setUseProfileShippingInfo(false);
    setIsAddressModalOpen(false);
  };

  const handlePreparePayment = async () => {
    const item = items[0];
    if (!item || !isAgreed || isPreparing || paymentMethod !== "TOSS") return;
    setIsPreparing(true);
    try {
      const response = await authorize((accessToken) =>
        prepareOrder(accessToken, {
          targetId: item.productId,
          targetType: "PRODUCT",
          price: String(item.price),
          quantity: item.quantity,
          overwriteExisting: true,
          useProfileShippingInfo,
          ...(useProfileShippingInfo ? {} : {
            recipientName: shippingAddress.recipientName,
            recipientPhoneNumber: shippingAddress.recipientPhoneNumber,
            recipientAddress: shippingAddress.recipientAddress,
          }),
          shippingMemo: deliveryMessages[deliveryMessage],
        }, crypto.randomUUID()),
      );
      setPreparedOrder(response);
      setIsPaymentModalOpen(true);
    } finally {
      setIsPreparing(false);
    }
  };

  return (
    <SiteLayout>
      <section className="checkout-page" aria-labelledby="checkout-title">
        <header className="checkout-title-row"><div><span>CHECKOUT</span><h1 id="checkout-title">주문하기</h1><p>배송 정보와 주문 상품을 확인한 뒤 결제를 진행해 주세요.</p></div></header>
        <div className="checkout-layout">
          <div className="checkout-main">
            <section className="checkout-card">
              <div className="checkout-section-title"><h2>배송 정보</h2><button type="button" onClick={() => { setDraftAddress(shippingAddress); setIsAddressModalOpen(true); }}>배송지 변경</button></div>
              <div className="checkout-address"><strong>{shippingAddress.recipientName}<em>기본 배송지</em></strong><p>{shippingAddress.recipientPhoneNumber}</p><p>{shippingAddress.recipientAddress}</p></div>
              <CommerceSelect ariaLabel="배송 요청사항" options={deliveryMessageOptions} value={deliveryMessage} onChange={setDeliveryMessage} />
            </section>
            <section className="checkout-card">
              <div className="checkout-section-title"><h2>주문 상품</h2><span>{items.length}종</span></div>
              {isLoading ? <p>주문 상품을 불러오고 있습니다.</p> : null}
              <div className="checkout-items">{items.map((item) => <article key={item.id}><span className="checkout-item-thumb">{item.name.slice(0, 1)}</span><div><strong>{item.name}</strong><small>{item.option} · 수량 {item.quantity}개</small></div><b>{(item.price * item.quantity).toLocaleString("ko-KR")}원</b></article>)}</div>
            </section>
            <section className="checkout-card"><div className="checkout-section-title"><h2>결제 수단</h2></div><div className="checkout-payment-methods">
              {paymentMethods.map((method) => <button className={`${method.className}${paymentMethod === method.id ? " is-active" : ""}`} type="button" key={method.id} onClick={() => handlePaymentMethod(method.id)}><span><img src={method.icon} alt="" aria-hidden="true" /></span><strong>{method.label}</strong></button>)}
            </div></section>
          </div>
          <aside className="checkout-summary">
            <h2>최종 결제 금액</h2><dl><div><dt>상품 금액</dt><dd>{productAmount.toLocaleString("ko-KR")}원</dd></div><div><dt>배송비</dt><dd>{shippingFee ? `${shippingFee.toLocaleString("ko-KR")}원` : "무료"}</dd></div><div><dt>쿠폰 할인</dt><dd>- 0원</dd></div></dl>
            <div className="checkout-summary-total"><span>총 결제 금액</span><strong>{totalAmount.toLocaleString("ko-KR")}원</strong></div>
            <label><input type="checkbox" checked={isAgreed} onChange={(event) => setIsAgreed(event.target.checked)} /> 주문 내용을 확인했으며 결제에 동의합니다.</label>
            <button type="button" disabled={items.length === 0 || !isAgreed || isPreparing} onClick={() => void handlePreparePayment()}>{isPreparing ? "주문 준비 중..." : `${totalAmount.toLocaleString("ko-KR")}원 결제하기`}</button>
          </aside>
        </div>
      </section>
      {isUnavailableModalOpen ? <NoticeModal title="결제 수단 안내" onClose={() => setIsUnavailableModalOpen(false)}>아직 구현 중인 결제 수단입니다.</NoticeModal> : null}
      {isAddressModalOpen ? <HeaderModal labelledBy="shipping-address-modal-title" onClose={() => setIsAddressModalOpen(false)}><header className="header-modal-header"><h2 id="shipping-address-modal-title">배송지 변경</h2><CloseButton onClick={() => setIsAddressModalOpen(false)} /></header><div className="header-modal-content checkout-address-form"><label>수령인<input value={draftAddress.recipientName} onChange={(event) => setDraftAddress({ ...draftAddress, recipientName: event.target.value })} /></label><label>연락처<input type="tel" value={draftAddress.recipientPhoneNumber} onChange={(event) => setDraftAddress({ ...draftAddress, recipientPhoneNumber: event.target.value })} /></label><label>배송지 주소<input value={draftAddress.recipientAddress} onChange={(event) => setDraftAddress({ ...draftAddress, recipientAddress: event.target.value })} /></label><button className="checkout-modal-confirm" type="button" onClick={saveAddress}>배송지 저장</button></div></HeaderModal> : null}
      {isPaymentModalOpen && preparedOrder ? <HeaderModal labelledBy="mock-toss-payment-modal-title" onClose={() => setIsPaymentModalOpen(false)}><header className="header-modal-header"><h2 id="mock-toss-payment-modal-title">토스페이먼츠 모의 결제</h2><CloseButton onClick={() => setIsPaymentModalOpen(false)} /></header><div className="header-modal-content checkout-payment-modal-content"><strong>{totalAmount.toLocaleString("ko-KR")}원</strong><span>주문 준비가 완료되었습니다. 모의 결제를 진행할 수 있습니다.</span><small>주문번호: {preparedOrder.orderId}</small><button className="checkout-modal-confirm" type="button" onClick={() => setIsPaymentModalOpen(false)}>확인</button></div></HeaderModal> : null}
    </SiteLayout>
  );
}

function NoticeModal({ children, onClose, title }: { children: string; onClose: () => void; title: string }) {
  return <HeaderModal labelledBy="payment-not-ready-modal-title" onClose={onClose}><header className="header-modal-header"><h2 id="payment-not-ready-modal-title">{title}</h2><CloseButton onClick={onClose} /></header><div className="header-modal-content checkout-notice-modal"><span>{children}</span><button className="checkout-modal-confirm" type="button" onClick={onClose}>확인</button></div></HeaderModal>;
}

function CloseButton({ onClick }: { onClick: () => void }) {
  return <button type="button" aria-label="모달 닫기" onClick={onClick}><img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" /></button>;
}

function toCheckoutItem(item: CartItem): CheckoutItem {
  return { id: item.id, productId: item.productId, name: item.name, option: item.option, price: item.price, quantity: item.quantity };
}
