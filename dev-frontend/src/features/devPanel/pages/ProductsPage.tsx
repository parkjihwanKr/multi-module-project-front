import AppLayout from "../layouts/AppLayout";
import Header from "../common/Header";
import Footer from "../common/Footer";
import { useDevPanel } from "../hooks/useDevPanel";
import { useEffect } from "react";
import { useMeStore } from "../store/meStore";
import { useNavigate } from "react-router-dom";
import RoleActionMenu from "../components/products/RoleActionMenu";
import ScrollToTopButton from "../components/common/ScrollToTopButton";
import { useSummarizedProducts } from "../hooks/useSummarizedProducts";

type Props = { mine?: boolean };

export default function ProductsPage({ mine = false }: Props) {
  const { onLogin, onLogout } = useDevPanel();
  const { me, refreshMe } = useMeStore();
  const navigate = useNavigate();

  // 역할 동기화
  useEffect(() => {
    if (!me) refreshMe().catch(() => void 0);
  }, [me, refreshMe]);

  const role = me?.role;
  const canManage = role === "ROLE_ADMIN" || role === "ROLE_SELLER";

  const { items, loading, err, hasMore, loadMore, reload } = useSummarizedProducts({
    mine,
    size: 20,
    auto: true,
  });

  return (
      <AppLayout header={<Header onLogin={onLogin} onLogout={onLogout} />} footer={<Footer />}>
        <div className="px-6 pt-16 pb-14">
          {/* 제목 + 우측 권한 메뉴 */}
          <div className="mb-6 relative">
            <div className="absolute right-0 top-1/2 -translate-y-1/2">
              <RoleActionMenu
                  enabled={!!canManage}
                  label="상품 관리"
                  onCreate={() => navigate("/products/create")}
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

          {/* 에러/로딩 */}
          {err && (
              <div className="mb-4 rounded-xl border border-red-700 bg-red-900/30 p-3 text-sm">
                {err}
                <button className="underline ml-2" onClick={reload}>다시 시도</button>
              </div>
          )}
          {loading && items.length === 0 && (
              <div className="mb-3 text-sm opacity-70">불러오는 중...</div>
          )}

          {/* 간단 카드 그리드 (요약 응답 스펙 최소 가정: name/price/thumbnail 유무에 관계없이 안전 렌더) */}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p: any) => {
              const id = p.id ?? p.productId ?? crypto.randomUUID();
              const title = p.name ?? p.title ?? `상품 #${id}`;
              const price = p.price ?? p.amount ?? undefined;
              const thumb = p.thumbnailUrl ?? p.imageUrl ?? p.thumbnail?.url ?? null;

              return (
                  <li key={id} className="rounded-xl border border-zinc-700 bg-zinc-800/50 p-3">
                    {thumb && (
                        <img
                            src={thumb}
                            alt={title}
                            className="mb-3 h-40 w-full object-cover rounded-lg border border-zinc-700"
                        />
                    )}
                    <div className="text-lg font-semibold mb-1">{title}</div>
                    <div className="text-sm opacity-80">{price != null ? `${price.toLocaleString()}원` : "가격 정보 없음"}</div>
                  </li>
              );
            })}
          </ul>

          {/* 더 보기 */}
          {hasMore && (
              <div className="flex justify-center mt-6">
                <button
                    onClick={loadMore}
                    disabled={loading}
                    className="px-4 py-2 rounded-xl border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 transition"
                >
                  {loading ? "불러오는 중..." : "더 보기"}
                </button>
              </div>
          )}
        </div>

        <ScrollToTopButton threshold={200} />
      </AppLayout>
  );
}
