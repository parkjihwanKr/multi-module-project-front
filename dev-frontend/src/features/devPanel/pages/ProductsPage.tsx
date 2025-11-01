// src/features/devPanel/pages/ProductsPage.tsx
import { useNavigate } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import Header from "../common/Header";
import Footer from "../common/Footer";
import ActionButton from "../components/ActionButton";
import { useDevPanel } from "../hooks/useDevPanel";
import ProductGrid from "../components/products/ProductGrid";

type Props = { mine?: boolean }; // 기본 false = 전체, true = 내 상품

export default function ProductsPage({ mine = false }: Props) {
  const navigate = useNavigate();
  const { onLogin, onLogout } = useDevPanel();

  const goAll = () => navigate("/products");
  const goMine = () => navigate("/my-products");

  return (
      <AppLayout header={<Header onLogin={onLogin} onLogout={onLogout} />} footer={<Footer />}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold">
              {mine ? "나의 상품 리스트" : "모든 상품"}
            </h1>
          </div>

          {/* 공통 그리드: mine 플래그만 다르게 전달 */}
          <ProductGrid mine={mine} pageSize={20} />
        </div>
      </AppLayout>
  );
}
