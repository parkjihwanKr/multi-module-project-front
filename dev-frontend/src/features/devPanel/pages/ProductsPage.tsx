import AppLayout from "../layouts/AppLayout";
import Header from "../common/Header";
import Footer from "../common/Footer";
import {useDevPanel} from "../hooks/useDevPanel";
import ProductGrid from "../components/products/ProductGrid";
import ScrollToTopButton from "../components/common/ScrollToTopButton";
import RoleActionMenu from "../components/products/RoleActionMenu";
import {useEffect} from "react";
import {useMeStore} from "../store/meStore";
import {useNavigate} from "react-router-dom";

type Props = { mine?: boolean }; // 기본 false = 전체, true = 내 상품

export default function ProductsPage({ mine = false }: Props) {
  const { onLogin, onLogout } = useDevPanel();
  const { me, refreshMe } = useMeStore();
  const navigate = useNavigate();

  // 메인 진입 시 개인정보(역할 포함) 동기화
  useEffect(() => {
    if (!me) {
      refreshMe().catch(() => void 0);
    }
    console.log("me store : ", me);
  }, [me, refreshMe]);

  // 'ROLE_ADMIN' | 'ROLE_SELLER' | 'ROLE_USER' | undefined
  const role = me?.role;
  const canManage = role === "ROLE_ADMIN" || role === "ROLE_SELLER";

  return (
      <AppLayout header={<Header onLogin={onLogin} onLogout={onLogout} />} footer={<Footer />}>
        {/* 고정 Header(h-14)/Footer(h-12)와 겹치지 않도록 상하 패딩 */}
        <div className="px-6 pt-16 pb-14">
          {/* 제목 가운데 + 우측에 액션 메뉴 */}
          <div className="mb-6 relative">
            {/* 우측 액션: ROLE_ADMIN/ROLE_SELLER만 활성화 */}
            <div className="absolute right-0 top-1/2 -translate-y-1/2">
              <RoleActionMenu
                  enabled={canManage}
                  names={{
                    create: "새 상품 만들기",
                    listMine: "내 상품 보기",
                    editMine: "내 상품 편집",
                    deleteMine: "내 상품 삭제",
                  }}
                  label="상품 관리"
                  onCreate={() => navigate("/products/create")}
                  onListMine={() => navigate("/my-products")}
                  onEditMine={() => navigate("/my-products/edit")}
                  onDeleteMine={() => navigate("/my-products/delete")}
              />
            </div>

            <h1 className="text-3xl md:text-4xl font-extrabold text-center">
              {mine ? "나의 상품 리스트" : "모든 상품"}
            </h1>
          </div>

          {/* 제품 그리드 */}
          <ProductGrid mine={mine} pageSize={20} />
        </div>

        {/* 바디(window) 스크롤 기준 */}
        <ScrollToTopButton threshold={200} />
      </AppLayout>
  );
}
