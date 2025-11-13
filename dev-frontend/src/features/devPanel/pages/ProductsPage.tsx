// src/features/devPanel/pages/ProductsPage.tsx
import AppLayout from "../layouts/AppLayout";
import Header from "../components/common/Header.tsx";
import Footer from "../components/common/Footer.tsx";
import { useDevPanel } from "../hooks/useDevPanel";
import {useEffect, useCallback, useState} from "react";
import { useMeStore } from "../store/meStore";
import { useNavigate, useLocation } from "react-router-dom";
import RoleActionMenu from "../components/products/RoleActionMenu";
import ScrollToTopButton from "../components/common/ScrollToTopButton";

import { useProductGrid } from "../components/products/hooks/useProductGrid";
import Pagination from "../components/common/Pagination";
import ProductCards from "../components/products/ProductCards";
import CreateProductModal from "@/features/devPanel/components/products/CreateProductModal.tsx"; // 프리젠테이션(그리드 렌더 전용)

type Props = { mine?: boolean };

export default function ProductsPage(props: Props) {
  const { onLogin, onLogout } = useDevPanel();
  const { me, refreshMe } = useMeStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // props 우선, 없으면 경로로 분기(/my-products면 true)
  const mine =
      typeof props.mine === "boolean"
          ? props.mine
          : pathname.includes("/my-products");

  // 2) 역할 동기화
  useEffect(() => {
    if (!me) refreshMe().catch(() => void 0);
  }, [me, refreshMe]);

  const role = me?.role;
  const canManage = role === "ROLE_ADMIN" || role === "ROLE_SELLER";

  // 3) 페이지네이션만 사용 (더보기 X), 5×4(20) 고정 + 패딩
  const pageSize = 20;
  const {
    page, setPage, totalPages, loading,
    padded, canPrev, canNext,
  } = useProductGrid({ mine, pageSize });

  const handleItemClick = useCallback(
      (id: string) => navigate(`/products/${id}`),
      [navigate]
  );

  const [openCreate, setOpenCreate] = useState(false);

  return (
      <AppLayout header={<Header onLogin={onLogin} onLogout={onLogout} />} footer={<Footer />}>
        <div className="px-6 pt-12 md:pt-28 pb-16">
          {/* 제목 + 우측 권한 메뉴 (유지) */}
          <div className="mb-6 relative">
            <div className="absolute right-0 top-1/2 -translate-y-1/2">
              <RoleActionMenu
                  enabled={canManage}
                  label="상품 관리"
                  onCreate={() => setOpenCreate(true)}
                  onListMine={() => navigate("/my-products")}
                  onEditMine={() => navigate("/my-products/edit")}
                  onDeleteMine={() => navigate("/my-products/delete")}
                  names={{
                    create: "상품 생성",
                    listMine: "나의 상품 확인",
                    editMine: "나의 상품 수정",
                    deleteMine: "나의 상품 삭제",
                  }}
              />
            </div>

            <h1 className="text-3xl md:text-4xl font-extrabold text-center">
              {mine ? "나의 상품 리스트" : "모든 상품"}
            </h1>
          </div>

          {/* 본문: 5×4 고정 그리드 (항상 20칸) */}
          <ProductCards items={padded} onItemClick={handleItemClick} canManage={canManage}/>

          {/* 하단: 페이지네이션 (상단 제거) */}
          <div className="mt-6">
            <Pagination
                page={page}
                totalPages={totalPages}
                canPrev={canPrev}
                canNext={canNext}
                loading={loading}
                onPrev={() => setPage((p) => Math.max(1, p - 1))}
                onNext={() => setPage((p) => p + 1)}
                onChangePage={(to) =>
                    setPage(() => Math.max(1, totalPages ? Math.min(totalPages, to) : to))
                }
            />
          </div>
        </div>
        {/* not error */}
        {canManage && (
            <CreateProductModal
                open={openCreate}
                onClose={() => setOpenCreate(false)}
                onSuccess={() => {
                  setOpenCreate(false);
                  setPage(1);
                }}
            />
        )}
        <ScrollToTopButton threshold={200} />
      </AppLayout>
  );
}
