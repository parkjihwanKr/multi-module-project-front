// src/features/devPanel/pages/MyProductsPage.tsx
import {useNavigate} from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import Header from "../common/Header";
import Footer from "../common/Footer";
import ActionButton from "../components/ActionButton";
import {useDevPanel} from "../hooks/useDevPanel";
import ProductGrid from "../components/products/ProductGrid";

export default function MyProductsPage() {
  const navigate = useNavigate();
  const { onLogin, onLogout } = useDevPanel();

  const onListProducts = () => navigate("/my-products");

  return (
      <AppLayout header={<Header onLogin={onLogin} onLogout={onLogout} />} footer={<Footer />}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold">나의 상품 리스트</h1>
            <ActionButton
                label="모든 상품 페이지 보기"
                onClick={onListProducts}
                loading={false}
            />
          </div>

          {/* 페이지네이션 + 4x5 그리드 (mine=true) */}
          <ProductGrid mine pageSize={20} />
        </div>
      </AppLayout>
  );
}
