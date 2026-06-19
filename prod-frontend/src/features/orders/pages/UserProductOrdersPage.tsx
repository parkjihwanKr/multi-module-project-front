import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import closeIcon from "../../../asset/icon/common/close.svg";
import searchIcon from "../../../asset/icon/common/search.svg";
import summaryActiveIcon from "../../../asset/icon/promotion/summary-active.svg";
import summaryAllIcon from "../../../asset/icon/promotion/summary-all.svg";
import summaryEndedIcon from "../../../asset/icon/promotion/summary-ended.svg";
import summaryPaymentPendingIcon from "../../../asset/icon/promotion/summary-payment-pending.svg";
import summaryRequestedIcon from "../../../asset/icon/promotion/summary-requested.svg";
import summaryScheduledIcon from "../../../asset/icon/promotion/summary-scheduled.svg";
import CommerceActionButton from "../../../components/CommerceActionButton";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import HeaderModal from "../../../components/header/HeaderModal";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import { addCartItem } from "../../cart/api/addCartItem";
import { deleteCartItems } from "../../cart/api/deleteCartItems";
import {
  productCategoryOptions,
  productTagOptions,
  type ProductCategoryFilter,
  type ProductTagFilter,
} from "../../products/constants/productFilters";
import { products } from "../../products/constants/mockProducts";
import OrderStatusBadge from "../components/OrderStatusBadge";
import { orderItems } from "../constants/mockOrders";
import type { OrderStatus } from "../types/orderStatus";

const ORDER_ITEMS_PER_PAGE = 4;
const prices = [12900, 19800, 23900, 28000];
const statuses: OrderStatus[] = ["COMPLETED", "PAID", "SHIPPING", "COMPLETED"];
const productIds = ["daily-hoodie", "meme-mug", "sticker-pack", "mood-lamp"];
const refundableStatuses = new Set<OrderStatus>(["PAID", "SHIPPING", "COMPLETED"]);
const statusLabels: Record<OrderStatus, string> = {
  PREPARE: "준비",
  PAYMENT_PENDING: "결제 대기",
  PAID: "결제 완료",
  SHIPPING: "배송 중",
  COMPLETED: "배송 완료",
  REJECTED: "거절",
  REFUNDING: "환불 중",
  CANCELLED: "취소",
  REFUNDED: "환불 완료",
};
const visibleSummaryStatuses: OrderStatus[] = ["PAID", "SHIPPING", "COMPLETED", "REFUNDING", "REFUNDED"];
const yearOptions: CommerceSelectOption[] = ["2026", "2025", "2024"].map((year) => ({ label: `${year}년`, value: year }));
const monthOptions: CommerceSelectOption[] = [
  { label: "전체 월", value: "all" },
  ..."01 02 03 04 05 06 07 08 09 10 11 12".split(" ").map((month) => ({ label: `${month}월`, value: month })),
];

type CartSuccessModalState = {
  cartItemId: string;
  orderId: string;
  productTitle: string;
} | null;

export default function UserProductOrdersPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ProductCategoryFilter>("");
  const [selectedTag, setSelectedTag] = useState<ProductTagFilter>("");
  const [selectedYear, setSelectedYear] = useState("2026");
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [pendingCartOrderId, setPendingCartOrderId] = useState<string | null>(null);
  const [cartItemsByOrder, setCartItemsByOrder] = useState<Record<string, string>>({});
  const [cartSuccessModal, setCartSuccessModal] = useState<CartSuccessModalState>(null);

  const filteredItems = useMemo(
    () =>
      orderItems.filter((item) => {
        const sourceIndex = orderItems.findIndex((order) => order.id === item.id);
        const product = products.find((candidate) => candidate.id === productIds[sourceIndex % productIds.length]);
        const normalizedKeyword = keyword.trim().toLowerCase();
        const matchesKeyword = !normalizedKeyword || item.title.toLowerCase().includes(normalizedKeyword);
        const matchesCategory = !selectedCategory || product?.kind === selectedCategory;
        const matchesTag = !selectedTag || product?.tag === selectedTag;
        const matchesYear = item.orderedAt.startsWith(selectedYear);
        const matchesMonth = selectedMonth === "all" || item.orderedAt.slice(5, 7) === selectedMonth;

        return matchesKeyword && matchesCategory && matchesTag && matchesYear && matchesMonth;
      }),
    [keyword, selectedCategory, selectedMonth, selectedTag, selectedYear],
  );

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ORDER_ITEMS_PER_PAGE));
  const visibleOrderItems = useMemo(
    () => filteredItems.slice((currentPage - 1) * ORDER_ITEMS_PER_PAGE, currentPage * ORDER_ITEMS_PER_PAGE),
    [currentPage, filteredItems],
  );
  const totalAmount = orderItems.reduce((total, item, index) => total + prices[index % prices.length] * item.quantity, 0);
  const statusSummaryItems = useMemo(() => {
    const counts = orderItems.reduce(
      (acc, _item, index) => {
        const status = statuses[index % statuses.length];
        acc[status] = (acc[status] ?? 0) + 1;
        return acc;
      },
      {} as Partial<Record<OrderStatus, number>>,
    );

    return [
      { icon: summaryAllIcon, label: "전체 주문", value: `${orderItems.length}건`, className: "is-total" },
      ...visibleSummaryStatuses.map((status) => ({
        icon:
          status === "PAID"
            ? summaryPaymentPendingIcon
            : status === "SHIPPING"
              ? summaryScheduledIcon
              : status === "COMPLETED"
                ? summaryEndedIcon
                : status === "REFUNDING"
                  ? summaryRequestedIcon
                  : summaryActiveIcon,
        label: statusLabels[status],
        value: `${counts[status] ?? 0}건`,
        className: `is-${status.toLowerCase().replace("_", "-")}`,
      })),
      { icon: summaryActiveIcon, label: "총 결제 금액", value: `${totalAmount.toLocaleString("ko-KR")}원`, className: "is-cost" },
    ];
  }, [totalAmount]);

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

  const handleToggleCart = async (item: (typeof orderItems)[number], sourceIndex: number) => {
    const existingCartItemId = cartItemsByOrder[item.id];
    setPendingCartOrderId(item.id);

    try {
      if (existingCartItemId) {
        await deleteCartItems([existingCartItemId]);
        setCartItemsByOrder((current) => {
          const next = { ...current };
          delete next[item.id];
          return next;
        });
        return;
      }

      const product = products.find((candidate) => candidate.id === productIds[sourceIndex % productIds.length]) ?? {
        id: productIds[sourceIndex % productIds.length],
        title: item.title,
        tag: "#PRODUCT",
        imageLabel: item.imageLabel,
        kind: "product" as const,
      };
      const cartItem = await addCartItem(product, item.quantity);
      setCartItemsByOrder((current) => ({ ...current, [item.id]: cartItem.id }));
      setCartSuccessModal({ cartItemId: cartItem.id, orderId: item.id, productTitle: item.title });
    } finally {
      setPendingCartOrderId(null);
    }
  };

  return (
    <SiteLayout>
      <section className="user-orders-page" aria-labelledby="user-product-orders-title">
        <h1 id="user-product-orders-title">내가 구매한 상품</h1>

        <div className="user-orders-filters">
          <CommerceSelect ariaLabel="카테고리" options={productCategoryOptions} value={selectedCategory} onChange={setSelectedCategory} />
          <CommerceSelect ariaLabel="태그" options={productTagOptions} value={selectedTag} onChange={setSelectedTag} />
          <div className="user-orders-period">
            <CommerceSelect ariaLabel="구매 연도" options={yearOptions} value={selectedYear} onChange={setSelectedYear} />
            <CommerceSelect ariaLabel="구매 월" options={monthOptions} value={selectedMonth} onChange={setSelectedMonth} />
          </div>
          <label className="user-orders-search">
            <span className="sr-only">상품명 검색</span>
            <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="상품명으로 검색하세요" />
            <img src={searchIcon} alt="" aria-hidden="true" />
          </label>
        </div>

        <section className="seller-orders-status-summary user-orders-seller-summary" aria-label="주문 상태 요약">
          {statusSummaryItems.map((item, index) => (
            <article className={item.className} key={item.label}>
              <span className={index === 0 ? "is-active" : undefined}>
                <img src={item.icon} alt="" aria-hidden="true" />
              </span>
              <strong>{item.label}</strong>
              <b>{item.value}</b>
            </article>
          ))}
        </section>

        <ul className="user-orders-grid">
          {visibleOrderItems.map((item) => {
            const sourceIndex = orderItems.findIndex((order) => order.id === item.id);
            const price = prices[sourceIndex % prices.length];
            const status = statuses[sourceIndex % statuses.length];
            const productId = productIds[sourceIndex % productIds.length];
            const isCartAdded = Boolean(cartItemsByOrder[item.id]);

            return (
              <li key={item.id}>
                <div className="user-order-product">
                  <div className="user-order-thumb" aria-hidden="true">
                    {item.imageLabel}
                  </div>
                  <div>
                    <OrderStatusBadge status={status} />
                    <h2>
                      <Link to={`/products/${productId}`}>{item.title}</Link>
                    </h2>
                    <p>일상에 가볍게 더하는 밈커머스 상품</p>
                    <span>
                      <b>옵션</b> {item.option}
                    </span>
                    <strong>{price.toLocaleString("ko-KR")}원</strong>
                    <small>
                      구매일 {item.orderedAt} | 주문번호 {item.id.replaceAll("-", "")}
                    </small>
                  </div>
                </div>
                <div className="user-order-actions">
                  <CommerceActionButton variant="primary">리뷰 쓰기</CommerceActionButton>
                  <CommerceActionButton
                    variant="primary"
                    disabled={pendingCartOrderId === item.id}
                    onClick={() => void handleToggleCart(item, sourceIndex)}
                  >
                    {pendingCartOrderId === item.id ? "처리 중" : isCartAdded ? "장바구니에서 제거" : "장바구니 담기"}
                  </CommerceActionButton>
                  {refundableStatuses.has(status) ? (
                    <CommerceActionButton variant="danger" to={`/orders/products/${item.id}/refund?productId=${productId}`}>
                      환불
                    </CommerceActionButton>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>

        <Pagination ariaLabel="구매한 상품 페이지 이동" currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      </section>
      {cartSuccessModal ? (
        <HeaderModal labelledBy="cart-success-title" onClose={() => setCartSuccessModal(null)}>
          <header className="header-modal-header">
            <h2 id="cart-success-title">장바구니 등록 완료</h2>
            <button type="button" aria-label="장바구니 등록 완료 닫기" onClick={() => setCartSuccessModal(null)}>
              <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
            </button>
          </header>
          <div className="promotion-confirm-modal">
            <p>{cartSuccessModal.productTitle}을 장바구니 등록에 성공했습니다.</p>
            <div className="promotion-confirm-actions">
              <button type="button" onClick={() => setCartSuccessModal(null)}>
                확인
              </button>
            </div>
          </div>
        </HeaderModal>
      ) : null}
    </SiteLayout>
  );
}
