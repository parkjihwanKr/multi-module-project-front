import { useState } from "react";
import DomainHubPage from "../../../components/DomainHubPage";
import NotImplementedModal from "../../../components/NotImplementedModal";
import orderHubIcon from "../../../asset/icon/hub/order.svg";
import { domainGuides } from "../../../constants/domainGuides";

const orderLinks = [
  { badge: "USER", title: "상품 주문 페이지", description: "구매한 상품 주문 내역을 확인합니다.", path: "/orders/products" },
  { badge: "SELLER", title: "나의 상품 주문 페이지", description: "등록한 상품의 주문 현황을 확인합니다.", path: "/orders/seller/products" },
];

export default function OrderHubPage() {
  const [modalTitle, setModalTitle] = useState("");
  const reviewItem = { badge: "REVIEW", title: "내 상품 리뷰", description: "판매 상품에 등록된 리뷰를 확인합니다.", onClick: () => setModalTitle("내 상품 리뷰") };
  const aiItem = { badge: "AI", title: "나의 상품 주문 AI 분석", description: "AI 주문 분석 리포트를 확인합니다.", onClick: () => setModalTitle("나의 상품 주문 AI 분석") };
  return (
    <>
      <DomainHubPage title="주문 관리"
                     description="구매 주문과 판매 주문 관리 화면을 선택해 주세요."
                     icon={orderHubIcon}
                     guide={{ title: domainGuides.order.title, description: domainGuides.order.description, path: "/orders/guide" }}
                     items={[...orderLinks, reviewItem, aiItem]} />
      {modalTitle ? <NotImplementedModal title={modalTitle} onClose={() => setModalTitle("")} /> : null}
    </>
  );
}
