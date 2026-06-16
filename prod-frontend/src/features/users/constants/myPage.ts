import cartIcon from "../../../asset/icon/mypage/cart.svg";
import chartIcon from "../../../asset/icon/mypage/chart.svg";
import historyIcon from "../../../asset/icon/mypage/history.svg";
import orderIcon from "../../../asset/icon/mypage/order.svg";
import productIcon from "../../../asset/icon/mypage/product.svg";
import shieldIcon from "../../../asset/icon/mypage/shield.svg";
import storeIcon from "../../../asset/icon/mypage/store.svg";
import promotionIcon from "../../../asset/icon/promotion/summary-active.svg";
import memeEmojiIcon from "../../../asset/logo/shopping-cat.png";
import type { OrderStatus } from "../../orders/types/orderStatus";

export const myPageSummaryItems = [
  { label: "주문", value: "23", linkLabel: "전체 주문 보기", path: "/orders/products", icon: orderIcon },
  { label: "장바구니", value: "7", linkLabel: "장바구니 보기", path: "/cart", icon: cartIcon },
  { label: "내 상품", value: "12", linkLabel: "상품 관리하기", path: "/products/my", icon: productIcon },
  { label: "프로모션", value: "6", linkLabel: "프로모션 관리", path: "/promotions", icon: promotionIcon },
  { label: "이모지/밈모지", value: "28", linkLabel: "이모지/밈모지", path: "/custom-emojis/my", icon: memeEmojiIcon },
];

export const myPageRecentOrders: { icon: string; title: string; date: string; orderId: string; status: OrderStatus; price: string }[] = [
  { icon: "HOOD", title: "행복한 밈냥이 이모지 팩", date: "2026.06.02", orderId: "20260602-0001234", status: "COMPLETED", price: "5,900원" },
  { icon: "STKR", title: "우주 탐험 밈냥 스티커", date: "2026.05.29", orderId: "20260529-0000987", status: "SHIPPING", price: "8,500원" },
  { icon: "MEME", title: "시바 밈 키링", date: "2026.05.24", orderId: "20260524-0000765", status: "PAID", price: "4,200원" },
  { icon: "MUG", title: "덕근 기원 밈 머그컵", date: "2026.05.18", orderId: "20260518-0000642", status: "REFUNDING", price: "12,900원" },
  { icon: "REAC", title: "반짝반짝 리액션 밈모지", date: "2026.05.11", orderId: "20260511-0000521", status: "CANCELLED", price: "3,900원" },
  { icon: "BAG", title: "밈커머스 데일리 캔버스 백", date: "2026.05.03", orderId: "20260503-0000388", status: "REFUNDED", price: "18,500원" },
];

export const myPageSecurityItems = [
  { title: "2단계 인증", description: "OAuth2 계정 보안 설정을 사용 중입니다.", icon: shieldIcon, badge: "사용중" },
  { title: "로그인 기록", description: "최근 로그인 2026.06.04 20:58", icon: historyIcon },
];

export const myPageSellerAssets = {
  chartIcon,
  storeIcon,
};
