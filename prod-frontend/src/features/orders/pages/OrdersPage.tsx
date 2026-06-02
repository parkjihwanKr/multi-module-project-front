import { useState } from "react";
import { Link } from "react-router-dom";
import NotImplementedModal from "../../../components/NotImplementedModal";
import SiteLayout from "../../../components/SiteLayout";

const orderLinks = [
  {
    title: "상품 주문 페이지",
    description: "USER 권한으로 내가 특정 상품을 주문한 내역을 확인합니다.",
    path: "/orders/products",
    badge: "USER",
  },
  {
    title: "나의 상품을 주문 페이지",
    description: "Seller 권한으로 등록한 내 상품을 누가 주문했는지 확인합니다.",
    path: "/orders/seller/products",
    badge: "SELLER",
  },
  {
    title: "내가 등록한 상품의 간단한 리뷰",
    description: "판매자가 등록한 상품에 달린 핵심 리뷰를 빠르게 봅니다.",
    path: "/orders/seller/reviews",
    badge: "REVIEW",
  },
];

const aiAnalysisCard = {
  title: "나의 상품 주문 페이지 AI 분석",
  description: "아직 미구현된 기능입니다.",
  badge: "AI",
};

export default function OrdersPage() {
  const [isAiAnalysisModalOpen, setIsAiAnalysisModalOpen] = useState(false);

  return (
    <SiteLayout>
      <section className="orders-page orders-hub-page" aria-labelledby="orders-page-title">
        <header>
          <h1 id="orders-page-title">주문 관리</h1>
          <p>구매자 주문 내역과 판매자 주문 관리 화면으로 이동할 수 있습니다.</p>
        </header>

        <div className="custom-emojis-grid">
          {orderLinks.map((item) => (
            <Link className="custom-emoji-card" key={item.path} to={item.path}>
              <span aria-hidden="true">{item.badge}</span>
              <strong>{item.title}</strong>
              <p>{item.description}</p>
            </Link>
          ))}
          <button className="custom-emoji-card" type="button" onClick={() => setIsAiAnalysisModalOpen(true)}>
            <span aria-hidden="true">{aiAnalysisCard.badge}</span>
            <strong>{aiAnalysisCard.title}</strong>
            <p>{aiAnalysisCard.description}</p>
          </button>
        </div>
      </section>

      {isAiAnalysisModalOpen ? (
        <NotImplementedModal
          title={aiAnalysisCard.title}
          description={aiAnalysisCard.description}
          onClose={() => setIsAiAnalysisModalOpen(false)}
        />
      ) : null}
    </SiteLayout>
  );
}
