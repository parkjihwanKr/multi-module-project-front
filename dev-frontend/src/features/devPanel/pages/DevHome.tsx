// src/features/devPanel/pages/DevHome.tsx
import AppLayout from "../layouts/AppLayout";
import Header from "../common/Header";
import Footer from "../common/Footer";
import DevPanelMain from "../components/common/DevPanelMain.tsx";
import { useDevPanel } from "../hooks/useDevPanel";
import { useNavigate } from "react-router-dom";
import ScrollToTopButton from "../components/common/ScrollToTopButton";

export default function DevHome() {
  const {
    loading, output, onLogin, onLogout, onMyInfo, onRequestPatchRole,
    onCreateProduct, onProductDetail, onOrderOne, onOrderHundred, onListPayments
  } = useDevPanel();
  const navigate = useNavigate();

  return (
      <AppLayout header={<Header onLogin={onLogin} onLogout={onLogout} />} footer={<Footer />}>
        {/* 고정 헤더/푸터와 겹치지 않게 상하 패딩 (사용 중이라면) */}
        <div className="px-6 pt-16 pb-14">
          <DevPanelMain
              loading={loading}
              output={output}
              onMyInfo={onMyInfo}
              onRequestPatchRole={onRequestPatchRole}
              onCreateProduct={onCreateProduct}
              onListMyProducts={() => navigate("/my-products")}
              onListProducts={() => navigate("/products")}
              onListMyOrders={() => navigate("/my-products")}
              onProductDetail={onProductDetail}
              onOrderOne={onOrderOne}
              onOrderHundred={onOrderHundred}
              onListPayments={onListPayments}
          />
        </div>

        {/* 바디(window) 스크롤 기준 */}
        <ScrollToTopButton threshold={200} />
      </AppLayout>
  );
}
