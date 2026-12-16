import { formatOrderAmount, toPaymentAmount } from "../utils/orderAmount";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import closeIcon from "../../../asset/icon/common/close.svg";
import kakaoPayIcon from "../../../asset/icon/payment/kakaopay48.png";
import naverPayIcon from "../../../asset/icon/payment/naverpay.svg";
import tossPaymentIcon from "../../../asset/icon/payment/tosspayment862.png";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import ExecuteApiModal from "../../../components/ExecuteApiModal";
import HeaderModal from "../../../components/header/HeaderModal";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import { getCartItems } from "../../cart/api/getCartItems";
import type { CartItem } from "../../cart/types";
import { getBurstProductDetail, getEmojiLikeProductDetail, getProductDetail, type ProductDetail } from "../../products/api/productDetails";
import { getMyPromotions } from "../../promotions/api/getMyPromotions";
import { getMyInfo } from "../../users/api/getMyInfo";
import { confirmPayment } from "../api/confirmPayment";
import { getOrder } from "../api/getOrder";
import { getQueuedProductOrderStatus, isQueuedProductOrderStatus, prepareOrder, type PrepareOrderItem, type PrepareOrderRequest, type PrepareOrderResponse } from "../api/prepareOrder";

import { getPromotion, type PromotionDetail } from "../../promotions/api/getPromotion";
import { prepareBurstOrder, getQueuedBurstOrderStatus } from "../api/prepareBurstOrder";
import { timeSalePurchaseError } from "../utils/timeSaleCheckout";
import CheckoutTermsModal from "../components/CheckoutTermsModal";

import ProductOptionSelector from "../../products/components/ProductOptionSelector";
import { showStandardResponseError } from "../../../components/StandardResponseErrorModal";
import { initialProductOptions, productColorLabel, productSelectionError, selectedProductStock } from "../../products/utils/productPurchaseOptions";

type CheckoutTargetType = "PRODUCT" | "PROMOTION" | "EMOJI" | "MEME_EMOJI" | "MEME_EMOJI_REGISTRATION";
type CheckoutItem = { id: string; cartItemId?: string; productId: string; targetType: CheckoutTargetType; name: string; option: string; price: number; quantity: number; color?: string; size?: string; product?: ProductDetail };
type ShippingAddress = { recipientName: string; recipientPhoneNumber: string; recipientAddress: string };
type TossPaymentsFactory = (clientKey: string) => { requestPayment: (method: "카드", options: Record<string, unknown>) => Promise<void> };
type PendingTossPayment = { orderId: string; idempotencyKey: string; burst?: boolean };
const pendingPaymentStorageKey = (orderId: string) => `memeowhub:pending-toss-payment:${orderId}`;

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
  const [loadError, setLoadError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("TOSS");
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const [shippingAddress, setShippingAddress] = useState(defaultAddress);
  const [draftAddress, setDraftAddress] = useState(defaultAddress);
  const [useProfileShippingInfo, setUseProfileShippingInfo] = useState(true);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isUnavailableModalOpen, setIsUnavailableModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isTossPaymentRequesting, setIsTossPaymentRequesting] = useState(false);
  const [isPaymentConfirming, setIsPaymentConfirming] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [preparedOrder, setPreparedOrder] = useState<Pick<PrepareOrderResponse, "orderId" | "totalPrice"> | null>(null);
  const [timeSalePromotion, setTimeSalePromotion] = useState<PromotionDetail | null>(null);
  const [queueRequestId, setQueueRequestId] = useState<string | null>(null);
  const [queuePollError, setQueuePollError] = useState("");
  const [queueRetry, setQueueRetry] = useState(0);
  const confirmingPaymentRef = useRef<string | null>(null);
  const productId = searchParams.get("productId");
  const promotionId = searchParams.get("promotionId");
  const timeSalePromotionId = searchParams.get("timeSalePromotionId");
  const isTimeSaleCheckout = Boolean(timeSalePromotionId);
  const selectedColor = searchParams.get("color") ?? "";
  const selectedSize = searchParams.get("size") ?? "";
  const selectedCartItemIds = searchParams.getAll("cartItemId");
  const selectedCartQuantities = searchParams.getAll("cartQuantity");
  const selectedCartColors = searchParams.getAll("cartColor");
  const selectedCartSizes = searchParams.getAll("cartSize");
  const selectedCartItemIdsKey = [...selectedCartItemIds, ...selectedCartQuantities, ...selectedCartColors, ...selectedCartSizes].join("\u0000");
  const isCartCheckout = searchParams.get("source") === "cart";
  const targetType = promotionId ? "PROMOTION" : toCheckoutTargetType(searchParams.get("targetType"));
  const blueGreenOrderBaseUrl = !isTimeSaleCheckout && !isCartCheckout && productId
    && (targetType === "EMOJI" || targetType === "MEME_EMOJI")
    ? import.meta.env.VITE_BLUE_GREEN_ORDER_API_BASE_URL?.trim() || undefined
    : undefined;
  const rawQuantity = Number(searchParams.get("quantity"));
  const quantity = Number.isSafeInteger(rawQuantity) && rawQuantity > 0 ? rawQuantity : 1;
  const paymentResult = searchParams.get("payment");
  const tossPaymentKey = searchParams.get("paymentKey");
  const tossOrderId = searchParams.get("orderId");
  const tossAmount = searchParams.get("amount");
  const queueStorageKey = blueGreenOrderBaseUrl
    ? `memeowhub:prepare-queue:blue-green:${blueGreenOrderBaseUrl}:${searchParams.toString()}`
    : `memeowhub:prepare-queue:${searchParams.toString()}`;

  useEffect(() => {
    setQueueRequestId(sessionStorage.getItem(queueStorageKey));
  }, [queueStorageKey]);

  useEffect(() => {
    let active = true;
    const loadItems = async () => {
      setIsLoading(true);
      setLoadError("");
      try {
        if (timeSalePromotionId) {
          if (!productId || promotionId || isCartCheckout) throw new Error("타임세일 구매 경로가 올바르지 않습니다.");
          const promotion = await getPromotion(timeSalePromotionId);
          if (promotion.type !== "TIME_SALE" || !["PRODUCT", "EMOJI", "MEME_EMOJI"].includes(promotion.targetType) || promotion.targetType !== targetType || promotion.targetId !== productId || !promotion.timeSale) {
            throw new Error("타임세일 상품 정보를 확인할 수 없습니다.");
          }
          const product = promotion.targetType === "PRODUCT" ? await getBurstProductDetail(productId)
            : await getEmojiLikeProductDetail(promotion.targetType === "EMOJI" ? "emoji" : "meme-emoji", productId);
          if (!product) throw new Error("행사 판매 대상을 찾을 수 없습니다.");
          const allocations = promotion.timeSale.stockAllocations;
          product.variants = product.variants?.filter((variant) => allocations.some((allocation) =>
            (allocation.color ?? "") === variant.color && (allocation.size ?? "") === variant.size));
          const price = Number(promotion.timeSale.unitPrice);
          if (!Number.isFinite(price) || price < 0) throw new Error("행사 상품 가격을 확인할 수 없습니다.");
          product.price = price;
          if (active) {
            setTimeSalePromotion(promotion);
            setItems([{ id: product.id, productId: product.id, targetType: targetType as "PRODUCT" | "EMOJI" | "MEME_EMOJI", name: product.title,
              option: "타임세일", price, quantity, product, ...initialProductOptions(product, selectedColor, selectedSize) }]);
          }
        } else if (promotionId) {
          const promotion = (await getMyPromotions()).find((item) => item.id === promotionId);
          if (active) setItems(promotion ? [{
            id: promotion.id,
            productId: promotion.id,
            targetType: "PROMOTION",
            name: promotion.title || "프로모션",
            option: "프로모션",
            price: Number(promotion.promotionFee),
            quantity: 1,
          }] : []);
        } else if (productId) {
          const product = targetType === "PRODUCT"
            ? await getProductDetail(productId)
            : await getEmojiLikeProductDetail(targetType === "EMOJI" ? "emoji" : "meme-emoji", productId);
          if (active) setItems(product ? [{ id: product.id, productId: product.id, targetType, name: product.title || "상품명 없음", option: product.tag, price: product.price, quantity, product, ...initialProductOptions(product, selectedColor, selectedSize) }] : []);
        } else {
          const cartItems = await getCartItems();
          const selectedIds = new Set(selectedCartItemIds);
          const selectedCartItems = (isCartCheckout
            ? cartItems.filter((item) => selectedIds.has(item.id))
            : cartItems.slice(0, 6));
          if (isCartCheckout && selectedCartItems.length !== selectedIds.size) {
            throw new Error("선택한 장바구니 상품을 찾을 수 없습니다.");
          }
          const checkoutItems = await Promise.all(selectedCartItems.map(async (item) => {
              const selectedIndex = selectedCartItemIds.indexOf(item.id);
              const requestedQuantity = Number(selectedCartQuantities[selectedIndex]);
              const checkoutItem = toCheckoutItem(item,
                selectedIndex >= 0 && Number.isSafeInteger(requestedQuantity) && requestedQuantity > 0
                  ? requestedQuantity : 1);
              const product = checkoutItem.targetType === "PRODUCT"
                ? await getProductDetail(item.productId)
                : await getEmojiLikeProductDetail(
                  checkoutItem.targetType === "EMOJI" ? "emoji" : "meme-emoji", item.productId);
              if (!product) throw new Error("상품 정보를 찾을 수 없습니다.");
              return { ...checkoutItem, name: product.title || checkoutItem.name, price: product.price, product, ...initialProductOptions(product, selectedCartColors[selectedIndex], selectedCartSizes[selectedIndex]) };
          }));
          if (active) setItems(checkoutItems);
        }
      } catch {
        if (active) {
          setItems([]);
          setLoadError("주문 상품을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void loadItems();
    return () => { active = false; };
  }, [productId, promotionId, timeSalePromotionId, quantity, targetType, isCartCheckout, selectedCartItemIdsKey, selectedColor, selectedSize]);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    void authorize(getMyInfo).then((myInfo) => {
      const address = { recipientName: myInfo.name, recipientPhoneNumber: myInfo.phoneNumber, recipientAddress: myInfo.address };
      setShippingAddress(address);
      setDraftAddress(address);
      setUseProfileShippingInfo(true);
      setUser(myInfo);
    }).catch(() => undefined);
  }, [authStatus, authorize, setUser]);

  useEffect(() => {
    if (!queueRequestId || authStatus !== "authenticated" || queuePollError) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const poll = async () => {
      try {
        const status = await authorize((accessToken) => isTimeSaleCheckout || blueGreenOrderBaseUrl
          ? getQueuedBurstOrderStatus(accessToken, queueRequestId, blueGreenOrderBaseUrl)
          : getQueuedProductOrderStatus(accessToken, queueRequestId));
        if (!active) return;
        if (status.status === "SUCCEEDED") {
          if (!status.orderId) throw new Error("완료된 주문 번호를 확인하지 못했습니다.");
          const order = await authorize((accessToken) => getOrder(accessToken, status.orderId!));
          if (!active) return;
          setPreparedOrder({ orderId: status.orderId, totalPrice: order.totalPrice });
          sessionStorage.removeItem(queueStorageKey);
          setQueueRequestId(null);
          setIsPaymentModalOpen(true);
          return;
        }
        if (status.status === "FAILED" || status.status === "PUBLISH_FAILED") {
          sessionStorage.removeItem(queueStorageKey);
          setQueueRequestId(null);
          setPaymentError(status.errorCode === "ORDER-052"
            ? `선택한 색상·사이즈의 상품 재고가 부족하거나 재고 정보를 찾을 수 없습니다. 옵션과 수량을 확인해 주세요. (접수 번호: ${queueRequestId})`
            : `주문 준비에 실패했습니다.${status.errorCode ? ` 오류 코드: ${status.errorCode}.` : ""} 접수 번호 ${queueRequestId}로 문의하거나 다시 시도해 주세요.`);
          return;
        }
        timer = setTimeout(() => void poll(), 1500);
      } catch {
        if (active) setQueuePollError("접수 상태를 확인하지 못했습니다. 같은 접수 번호로 다시 조회해 주세요.");
      }
    };
    void poll();
    return () => { active = false; if (timer) clearTimeout(timer); };
  }, [authStatus, authorize, queueRequestId, queuePollError, queueRetry, queueStorageKey, isTimeSaleCheckout, blueGreenOrderBaseUrl]);

  useEffect(() => {
    if (paymentResult !== "success" || !tossPaymentKey || !tossOrderId || !tossAmount) return;
    if (authStatus === "checking") {
      setIsPaymentConfirming(true);
      return;
    }
    if (authStatus === "guest") {
      setIsPaymentConfirming(false);
      setPaymentError("결제 승인을 완료하려면 로그인 상태를 확인해 주세요.");
      return;
    }

    const confirmationKey = `${tossOrderId}:${tossPaymentKey}`;
    if (confirmingPaymentRef.current === confirmationKey) return;

    const rawPendingPayment = sessionStorage.getItem(pendingPaymentStorageKey(tossOrderId));
    if (!rawPendingPayment) {
      setIsPaymentConfirming(false);
      setPaymentError("결제 승인에 필요한 주문 정보를 찾을 수 없습니다.");
      return;
    }

    let pendingPayment: PendingTossPayment;
    try {
      pendingPayment = JSON.parse(rawPendingPayment) as PendingTossPayment;
    } catch {
      setIsPaymentConfirming(false);
      setPaymentError("결제 승인 정보를 읽을 수 없습니다.");
      return;
    }
    if (!Number.isFinite(Number(tossAmount)) || Number(tossAmount) <= 0) {
      setIsPaymentConfirming(false);
      setPaymentError("결제 금액이 올바르지 않습니다.");
      return;
    }

    confirmingPaymentRef.current = confirmationKey;
    setIsPaymentConfirming(true);
    void authorize((accessToken) => confirmPayment(accessToken, {
      orderId: pendingPayment.orderId,
      providerCode: "TOSS",
      paymentKey: tossPaymentKey,
      currency: "KRW",
    }, pendingPayment.idempotencyKey, pendingPayment.burst === true)).then(() => {
      sessionStorage.removeItem(pendingPaymentStorageKey(tossOrderId));
    }).catch(() => {
      setPaymentError("결제 승인에 실패했습니다. 결제 상태를 확인해 주세요.");
    }).finally(() => {
      setIsPaymentConfirming(false);
      window.history.replaceState({}, "", checkoutPath(productId, promotionId, targetType, quantity, selectedCartItemIds, selectedCartQuantities, selectedColor, selectedSize, selectedCartColors, selectedCartSizes, timeSalePromotionId));
    });
  }, [authStatus, authorize, paymentResult, productId, promotionId, timeSalePromotionId, quantity, targetType, tossAmount, tossOrderId, tossPaymentKey, selectedCartItemIdsKey, selectedColor, selectedSize]);

  const productAmount = useMemo(() => items.reduce((total, item) => total + item.price * item.quantity, 0), [items]);
  const totalAmount = productAmount;
  const optionErrors = items.map((item) => item.product && item.targetType === "PRODUCT"
    ? productSelectionError(item.product, item.color ?? "", item.size ?? "", item.quantity) : "");
  const hasOptionError = optionErrors.some(Boolean);
  const lineItems = items.filter((item): item is CheckoutItem & { targetType: PrepareOrderItem["targetType"] } =>
    item.targetType === "PRODUCT" || item.targetType === "EMOJI" || item.targetType === "MEME_EMOJI");
  const canPreparePayment = !isLoading && items.length > 0 && !isPreparing && !queueRequestId && paymentMethod === "TOSS" && !hasOptionError;
  const changeItemOptions = (id: string, color: string, size: string) => {
    setItems((current) => current.map((item) => {
      if (item.id !== id || !item.product) return item;
      const stock = selectedProductStock(item.product, color, size);
      return { ...item, color, size, quantity: stock === undefined ? item.quantity : Math.max(1, Math.min(item.quantity, stock)) };
    }));
  };
  const changeItemQuantity = (item: CheckoutItem, value: number) => {
    const error = isTimeSaleCheckout && value > 2 ? "타임세일은 최대 2개까지 주문할 수 있습니다." : item.product ? productSelectionError(item.product, item.color ?? "", item.size ?? "", value) : "";
    if (!Number.isSafeInteger(value) || value < 1 || error) {
      showStandardResponseError({ status: 400, code: "VALID-ERROR", message: error || "주문 수량은 1 이상의 정수로 입력해 주세요." });
      return;
    }
    setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, quantity: value } : entry));
  };

  const handlePaymentMethod = (methodId: string) => {
    if (methodId !== "TOSS") { setIsUnavailableModalOpen(true); return; }
    setPaymentMethod(methodId);
  };

  const saveAddress = () => {
    if (!draftAddress.recipientName.trim() || !draftAddress.recipientPhoneNumber.trim() || !draftAddress.recipientAddress.trim()) return;
    const nextAddress = { recipientName: draftAddress.recipientName.trim(), recipientPhoneNumber: draftAddress.recipientPhoneNumber.trim(), recipientAddress: draftAddress.recipientAddress.trim() };
    const isUnchanged = nextAddress.recipientName === shippingAddress.recipientName && nextAddress.recipientPhoneNumber === shippingAddress.recipientPhoneNumber && nextAddress.recipientAddress === shippingAddress.recipientAddress;
    setShippingAddress(nextAddress);
    if (!isUnchanged) setUseProfileShippingInfo(false);
    setIsAddressModalOpen(false);
  };

  const handleOpenTerms = () => {
    if (!canPreparePayment) return;
    if (lineItems.length !== items.length) {
      setPaymentError("이 주문 유형은 다중 상품 주문 준비를 지원하지 않습니다.");
      return;
    }
    setIsTermsModalOpen(true);
  };

  const handlePreparePayment = async () => {
    if (!isTermsModalOpen || !canPreparePayment || lineItems.length !== items.length) return;
    setIsTermsModalOpen(false);
    if (lineItems.length > 20 || lineItems.some((item) => item.targetType !== "PRODUCT" && item.quantity !== 1)) {
      setPaymentError("주문은 최대 20종까지 가능하며 디지털 상품은 한 개씩만 구매할 수 있습니다.");
      return;
    }
    if (isTimeSaleCheckout) {
      const error = timeSalePromotion && productId ? timeSalePurchaseError(timeSalePromotion, productId) : "행사 정보를 확인해 주세요.";
      if (error || lineItems.length !== 1 || lineItems[0].quantity > 2) {
        setPaymentError(error || "타임세일은 상품 한 종류를 최대 2개까지 주문할 수 있습니다.");
        return;
      }
    }
    setIsPreparing(true);
    try {
      const request: PrepareOrderRequest = {
        ...(timeSalePromotionId ? { promotionId: timeSalePromotionId } : {}),
        items: lineItems.map((item) => ({
          ...(item.cartItemId ? { cartItemId: item.cartItemId } : {}),
          ...(item.targetType === "PRODUCT" ? { targetItemColor: item.color || undefined, targetItemSize: item.size || undefined } : {}),
          targetId: item.productId,
          targetType: item.targetType,
          unitPrice: String(item.price),
          quantity: item.quantity,
        })),
        useProfileShippingInfo,
        ...(useProfileShippingInfo ? {} : shippingAddress),
        shippingMemo: deliveryMessages[deliveryMessage],
      };
      const submissionKey = `${queueStorageKey}:submission`;
      const body = JSON.stringify(request);
      let submission: { body: string; key: string } | null = null;
      try { submission = JSON.parse(sessionStorage.getItem(submissionKey) ?? "null"); } catch { /* 저장된 요청이 없으면 새로 접수한다. */ }
      if (!submission || submission.body !== body || typeof submission.key !== "string") submission = { body, key: crypto.randomUUID() };
      sessionStorage.setItem(submissionKey, JSON.stringify(submission));
      const idempotencyKey = submission.key;
      const response = await authorize((accessToken) => isTimeSaleCheckout || blueGreenOrderBaseUrl
        ? prepareBurstOrder(accessToken, request, idempotencyKey, blueGreenOrderBaseUrl)
        : prepareOrder(accessToken, request, idempotencyKey));
      sessionStorage.removeItem(submissionKey);
      if (isQueuedProductOrderStatus(response)) {
        setQueuePollError("");
        sessionStorage.setItem(queueStorageKey, response.requestId);
        setQueueRequestId(response.requestId);
      } else {
        setPreparedOrder(response);
        setIsPaymentModalOpen(true);
      }
    } finally {
      setIsPreparing(false);
    }
  };

  const handleConfirmTossPayment = async () => {
    if (!preparedOrder || isTossPaymentRequesting) return;
    const tossPaymentsFactory = (window as unknown as { TossPayments?: TossPaymentsFactory }).TossPayments;
    const clientKey = import.meta.env.VITE_TOSS_CLIENT_KEY || "test_ck_6BYq7GWPVv9ex5XBjeB43NE5vbo1";
    if (typeof tossPaymentsFactory !== "function" || !clientKey) {
      setPaymentError("토스페이먼츠 테스트 키 또는 결제 모듈을 찾을 수 없습니다.");
      return;
    }

    setIsTossPaymentRequesting(true);
    setPaymentError("");
    try {
      setIsPaymentModalOpen(false);
      sessionStorage.setItem(pendingPaymentStorageKey(preparedOrder.orderId), JSON.stringify({
        orderId: preparedOrder.orderId,
        idempotencyKey: crypto.randomUUID(),
        burst: isTimeSaleCheckout,
      } satisfies PendingTossPayment));
      const successUrl = new URL("/checkout", window.location.origin);
      successUrl.searchParams.set("payment", "success");
      if (timeSalePromotionId) successUrl.searchParams.set("timeSalePromotionId", timeSalePromotionId);
      if (isCartCheckout) {
        successUrl.searchParams.set("source", "cart");
        selectedCartItemIds.forEach((id, index) => {
          successUrl.searchParams.append("cartItemId", id);
          const selection = items.find((item) => item.cartItemId === id);
          successUrl.searchParams.append("cartQuantity", String(selection?.quantity ?? selectedCartQuantities[index] ?? "1"));
          successUrl.searchParams.append("cartColor", selection?.color ?? "");
          successUrl.searchParams.append("cartSize", selection?.size ?? "");
        });
      }
      if (promotionId) {
        successUrl.searchParams.set("promotionId", promotionId);
      } else if (productId) {
        successUrl.searchParams.set("productId", productId);
        successUrl.searchParams.set("targetType", targetType);
        successUrl.searchParams.set("quantity", String(items[0]?.quantity ?? quantity));
        const selection = items[0];
        if (selection?.color) successUrl.searchParams.set("color", selection.color);
        if (selection?.size) successUrl.searchParams.set("size", selection.size);
      }

      await tossPaymentsFactory(clientKey).requestPayment("카드", {
        amount: toPaymentAmount(preparedOrder.totalPrice),
        orderId: preparedOrder.orderId,
        orderName: items.length > 1 ? `${items[0].name} 외 ${items.length - 1}종` : items[0]?.name ?? "MeMeowHub 주문",
        customerName: shippingAddress.recipientName,
        successUrl: successUrl.toString(),
        failUrl: `${window.location.origin}/checkout?payment=fail`,
      });
    } catch {
      setPaymentError("토스페이먼츠 결제창을 열지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setIsTossPaymentRequesting(false);
    }
  };

  const preparedAmount = preparedOrder ? preparedOrder.totalPrice : String(totalAmount);
  return <SiteLayout>
    <section className="checkout-page" aria-labelledby="checkout-title">
      <header className="checkout-title-row"><div><span>CHECKOUT</span><h1 id="checkout-title">주문하기</h1><p>배송 정보와 주문 상품을 확인한 뒤 결제를 진행해 주세요.</p></div></header>
      <div className="checkout-layout"><div className="checkout-main">
        <section className="checkout-card"><div className="checkout-section-title"><h2>배송 정보</h2><button type="button" onClick={() => { setDraftAddress(shippingAddress); setIsAddressModalOpen(true); }}>배송지 변경</button></div><div className="checkout-address"><strong>{shippingAddress.recipientName}<em>기본 배송지</em></strong><p>{shippingAddress.recipientPhoneNumber}</p><p>{shippingAddress.recipientAddress}</p></div><CommerceSelect ariaLabel="배송 요청사항" options={deliveryMessageOptions} value={deliveryMessage} onChange={setDeliveryMessage} /></section>
        <section className="checkout-card"><div className="checkout-section-title"><h2>주문 상품</h2><span>{items.length}종</span></div>{isLoading ? <p>주문 상품을 불러오고 있습니다.</p> : null}{loadError ? <p role="alert">{loadError}</p> : null}<div className="checkout-items">{items.map((item, index) => {
          const isEmojiItem = item.targetType === "EMOJI" || item.targetType === "MEME_EMOJI";
          return <article key={item.id} className={isEmojiItem ? "is-emoji-item" : undefined}>
          <div className="checkout-item-identity"><span className="checkout-item-thumb">{item.name.slice(0, 1)}</span><strong>{item.name}</strong><small>{item.option}</small></div>
          <div className="checkout-item-details">
            {isEmojiItem ? <div className="checkout-item-digital-summary">
              <span>주문 수량 {item.quantity.toLocaleString("ko-KR")}개</span>
              <span className="checkout-item-total"><span>총 가격 :</span><b>{(item.price * item.quantity).toLocaleString("ko-KR")}원</b></span>
            </div> : <>
            {item.product && item.targetType === "PRODUCT" ? <ProductOptionSelector product={item.product} color={item.color ?? ""} size={item.size ?? ""} onChange={(color, size) => changeItemOptions(item.id, color, size)} disabled={isPreparing || Boolean(queueRequestId) || Boolean(preparedOrder)} showStock={false} /> : null}
            <label className="checkout-item-quantity">수량<input type="number" min={1} max={isTimeSaleCheckout ? 2 : undefined} step={1} aria-label={`${item.name} 주문 수량`} value={item.quantity}
              disabled={item.targetType !== "PRODUCT" || isPreparing || Boolean(queueRequestId) || Boolean(preparedOrder)}
              onChange={(event) => changeItemQuantity(item, Number(event.target.value))} /></label>
            <dl className="checkout-item-options">
              {item.color ? <div><dt>색상</dt><dd>{productColorLabel(item.color)}</dd></div> : null}
              {item.size ? <div><dt>사이즈</dt><dd>{item.size}</dd></div> : null}
              <div><dt>주문 수량</dt><dd>{item.quantity.toLocaleString("ko-KR")}개</dd></div>
            </dl>
            </>}
            {optionErrors[index] ? <small role="alert">{optionErrors[index]}</small> : null}
          </div>{!isEmojiItem ? <div className="checkout-item-total"><span>총 가격 :</span><b>{(item.price * item.quantity).toLocaleString("ko-KR")}원</b></div> : null}
        </article>; })}</div></section>
        <section className="checkout-card"><div className="checkout-section-title"><h2>결제 수단</h2></div><div className="checkout-payment-methods">{paymentMethods.map((method) => <button className={`${method.className}${paymentMethod === method.id ? " is-active" : ""}`} type="button" key={method.id} onClick={() => handlePaymentMethod(method.id)}><span><img src={method.icon} alt="" aria-hidden="true" /></span><strong>{method.label}</strong></button>)}</div></section>
      </div><aside className="checkout-summary"><h2>최종 결제 금액</h2><dl><div><dt>상품 금액</dt><dd>{productAmount.toLocaleString("ko-KR")}원</dd></div><div><dt>배송비</dt><dd>무료</dd></div><div><dt>쿠폰 할인</dt><dd>- 0원</dd></div></dl><div className="checkout-summary-total"><span>총 결제 금액</span><strong>{totalAmount.toLocaleString("ko-KR")}원</strong></div><button type="button" disabled={!canPreparePayment} onClick={handleOpenTerms}>{isPreparing || queueRequestId ? "주문 준비 중..." : `${totalAmount.toLocaleString("ko-KR")}원 결제하기`}</button></aside></div>
    </section>
    {isTermsModalOpen ? <CheckoutTermsModal
      items={lineItems.map((item) => ({
        ...item,
        sellerDisplayName: item.product?.ownerNickname,
        options: [item.color ? productColorLabel(item.color) : "", item.size].filter(Boolean).join(" / "),
      }))}
      totalAmount={totalAmount}
      onClose={() => setIsTermsModalOpen(false)}
      onConfirm={() => void handlePreparePayment()}
    /> : null}
    {isUnavailableModalOpen ? <NoticeModal title="결제 수단 안내" onClose={() => setIsUnavailableModalOpen(false)}>아직 구현 중인 결제 수단입니다.</NoticeModal> : null}
    {isAddressModalOpen ? <HeaderModal labelledBy="shipping-address-modal-title" onClose={() => setIsAddressModalOpen(false)}><header className="header-modal-header"><h2 id="shipping-address-modal-title">배송지 변경</h2><CloseButton onClick={() => setIsAddressModalOpen(false)} /></header><div className="header-modal-content checkout-address-form"><label>수령인<input value={draftAddress.recipientName} onChange={(event) => setDraftAddress({ ...draftAddress, recipientName: event.target.value })} /></label><label>연락처<input type="tel" value={draftAddress.recipientPhoneNumber} onChange={(event) => setDraftAddress({ ...draftAddress, recipientPhoneNumber: event.target.value })} /></label><label>배송지 주소<input value={draftAddress.recipientAddress} onChange={(event) => setDraftAddress({ ...draftAddress, recipientAddress: event.target.value })} /></label><button className="checkout-modal-confirm" type="button" onClick={saveAddress}>배송지 저장</button></div></HeaderModal> : null}
    {queueRequestId ? <ExecuteApiModal
      title={queuePollError ? "주문 접수 상태 확인" : "주문 접수 완료"}
      message={queuePollError || "상품별 접수 순서에 따라 주문을 준비하고 있습니다. 완료되면 결제 단계로 이어집니다."}
      state={queuePollError ? "error" : "pending"}
      requestId={queueRequestId}
      onRetry={queuePollError ? () => { setQueuePollError(""); setQueueRetry((value) => value + 1); } : undefined}
    /> : null}
    {isPaymentModalOpen && preparedOrder ? <HeaderModal labelledBy="toss-payment-confirm-modal-title" onClose={() => setIsPaymentModalOpen(false)}><header className="header-modal-header"><h2 id="toss-payment-confirm-modal-title">토스페이먼츠 모의 결제</h2><CloseButton onClick={() => setIsPaymentModalOpen(false)} /></header><div className="header-modal-content checkout-payment-modal-content"><strong>{formatOrderAmount(preparedAmount)}원</strong><span>주문 준비가 완료되었습니다. 모의 결제를 진행할 수 있습니다.</span><small>주문번호: {preparedOrder.orderId}</small><button className="checkout-modal-confirm" type="button" onClick={() => void handleConfirmTossPayment()} disabled={isTossPaymentRequesting}>{isTossPaymentRequesting ? "결제창 여는 중..." : "확인"}</button></div></HeaderModal> : null}
    {isPaymentConfirming ? <HeaderModal labelledBy="payment-confirming-modal-title" onClose={() => undefined}><div className="header-modal-content checkout-notice-modal"><h2 id="payment-confirming-modal-title">결제 진행 중</h2><p role="status">결제가 진행 중입니다. 잠시만 기다려주세요.</p></div></HeaderModal> : null}
    {paymentError ? <NoticeModal title="결제 오류" onClose={() => setPaymentError("")}>{paymentError}</NoticeModal> : null}
  </SiteLayout>;
}

function NoticeModal({ children, onClose, title }: { children: string; onClose: () => void; title: string }) {
  return <HeaderModal labelledBy="checkout-notice-modal-title" onClose={onClose}><header className="header-modal-header"><h2 id="checkout-notice-modal-title">{title}</h2><CloseButton onClick={onClose} /></header><div className="header-modal-content checkout-notice-modal"><span>{children}</span><button className="checkout-modal-confirm" type="button" onClick={onClose}>확인</button></div></HeaderModal>;
}

function CloseButton({ onClick }: { onClick: () => void }) { return <button type="button" aria-label="모달 닫기" onClick={onClick}><img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" /></button>; }
function toCheckoutItem(item: CartItem, quantity: number): CheckoutItem {
  return {
    id: item.id,
    cartItemId: item.id,
    productId: item.productId,
    targetType: toCheckoutTargetType(item.option),
    name: item.name,
    option: item.option,
    price: item.price,
    quantity,
  };
}

function toCheckoutTargetType(value: string | null): CheckoutTargetType {
  const normalized = value?.trim().toUpperCase().replaceAll("-", "_");
  if (normalized === "PROMOTION") return "PROMOTION";
  if (normalized === "EMOJI") return "EMOJI";
  if (normalized === "MEME_EMOJI_REGISTRATION") return "MEME_EMOJI_REGISTRATION";
  if (normalized === "MEME_EMOJI" || normalized === "MEMEEMOJI") return "MEME_EMOJI";
  return "PRODUCT";
}

function checkoutPath(productId: string | null, promotionId: string | null, targetType: CheckoutTargetType, quantity: number, cartItemIds: string[], cartQuantities: string[], color: string, size: string, cartColors: string[], cartSizes: string[], timeSalePromotionId: string | null = null) {
  if (promotionId) return `/checkout?${new URLSearchParams({ promotionId }).toString()}`;
  if (cartItemIds.length > 0) {
    const params = new URLSearchParams({ source: "cart" });
    cartItemIds.forEach((id, index) => {
      params.append("cartItemId", id);
      params.append("cartQuantity", cartQuantities[index] ?? "1");
      params.append("cartColor", cartColors[index] ?? "");
      params.append("cartSize", cartSizes[index] ?? "");
    });
    return `/checkout?${params.toString()}`;
  }
  if (!productId) return "/checkout";
  const searchParams = new URLSearchParams({ productId, targetType, quantity: String(quantity) });
  if (timeSalePromotionId) searchParams.set("timeSalePromotionId", timeSalePromotionId);
  if (color) searchParams.set("color", color);
  if (size) searchParams.set("size", size);
  return `/checkout?${searchParams.toString()}`;
}
