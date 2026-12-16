import { useState } from "react";
import { useNavigate } from "react-router-dom";
import menuVerticalDotsIcon from "../../../asset/icon/common/menu-vertical-dots.svg";
import ActionDropdown, { type ActionDropdownItem } from "../../../components/ActionDropdown";
import CardSummary from "../../../components/CardSummary";
import type { MyItemOrderSummary } from "../api/getMyItemOrderSummaryPage";
import { statusLabels } from "../constants/orderDisplay";
import { sellerProductOrderStatusItems } from "../constants/sellerProductOrders";
import { formatOrderAmount } from "../utils/orderAmount";

export default function SellerProductOrdersList({ orders }: { orders: MyItemOrderSummary[] }) {
  if (!orders.length) return <p className="seller-orders-empty">조회된 주문이 없습니다.</p>;

  return <ul className="seller-product-status-card-list">
    {orders.map((item) => <li key={item.id}><SellerProductOrderStatusCard item={item} /></li>)}
  </ul>;
}

function SellerProductOrderStatusCard({ item }: { item: MyItemOrderSummary }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const statusIcon = sellerProductOrderStatusItems.find((status) => status.statuses?.includes(item.orderStatus))?.icon
    ?? sellerProductOrderStatusItems[0].icon;
  const detailHref = `/orders/products/${encodeURIComponent(item.id)}`;
  const menuItems: ActionDropdownItem[] = [{
    key: "detail",
    label: "주문 상세 조회",
    onClick: () => { setIsMenuOpen(false); navigate(detailHref); },
  }];

  return <CardSummary
    className="seller-product-status-card"
    icon={statusIcon}
    label={statusLabels[item.orderStatus]}
    onClick={() => navigate(detailHref)}
    value={`${formatOrderAmount(item.totalPrice)}원`}
    menu={<>
      <button type="button" className="seller-product-status-card-menu-trigger" aria-label={`${item.targetId} 주문 메뉴`} aria-expanded={isMenuOpen} onClick={() => setIsMenuOpen((current) => !current)}>
        <img src={menuVerticalDotsIcon} alt="" aria-hidden="true" />
      </button>
      {isMenuOpen ? <ActionDropdown items={menuItems} /> : null}
    </>}
  />;
}
