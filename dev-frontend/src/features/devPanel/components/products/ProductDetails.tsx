// src/features/product/components/products/ProductDetails.tsx
import {useEffect, useMemo} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {useProductDetails} from "./hooks/useProductDetails";
import {useImagePager} from "./hooks/useImagePager";
import {statusToLabel} from "./constants/status";
import {useMeStore} from "../../store/meStore.ts";
import {normalizeCdnUrl} from "./utils/normalizeCdnUrl";
import MediaPanel from "./components/MediaPanel";
import DetailsSidebar from "./components/DetailsSidebar";
import CertificateSection from "./components/CertificateSection";

export default function ProductDetails({ id }: { id?: string }) {
  const params = useParams();
  const navigate = useNavigate();
  const effectiveId = id ?? params.id;

  const { data, loading, error } = useProductDetails(effectiveId);

  const { me, refreshMe } = useMeStore();
  useEffect(() => {
    if (!me) refreshMe().catch(() => void 0);
  }, [me, refreshMe]);

  const isOwner = !!data?.isOwner;
  const canSeeCertificates = !!data?.isOwner || !!data?.certVisibility;

  const coverArg = useMemo(
      () => normalizeCdnUrl(data?.coverImageUrl ?? data?.coverImageKey ?? null),
      [data?.coverImageUrl, data?.coverImageKey]
  );

  const imagesArg = useMemo(() => {
    const urls = (data?.imageUrls ?? [])
    .map((u) => normalizeCdnUrl(u))
    .filter(Boolean) as string[];
    if (urls.length > 0) return urls;
    return (data?.imageKeyList ?? [])
    .map((k) => normalizeCdnUrl(k))
    .filter(Boolean) as string[];
  }, [data?.imageUrls, data?.imageKeyList]);

  const certificateUrls = useMemo(() => {
    const urls = (data?.certificateUrls ?? [])
    .map((u) => normalizeCdnUrl(u))
    .filter(Boolean) as string[];
    if (urls.length > 0) return urls;
    return (data?.certificateKeyList ?? [])
    .map((k) => normalizeCdnUrl(k))
    .filter(Boolean) as string[];
  }, [data?.certificateUrls, data?.certificateKeyList]);

  const { allImages, index, prev, next, indicator } = useImagePager(
      coverArg,
      imagesArg
  );

  const statusText = useMemo(() => statusToLabel(data?.status), [data?.status]);

  // 넓어진 레이아웃에 맞춰 패널 높이 상향
  const PANEL_HEIGHT = 520;

  return (
      <section className="relative min-h-screen overflow-y-auto">
        {/* 상단 타이틀 */}
        <div className="mx-auto w-full max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12">
          <div className="mb-4">
            <h1 className="text-2xl md:text-3xl font-bold text-center">
              {data?.name ?? (loading ? "로딩 중..." : error ? "상품을 찾을 수 없음" : "상품")}
            </h1>
            <div className="mt-1 text-center text-xs text-gray-400">
              {data?.updatedAt ? new Date(data.updatedAt).toLocaleString() : null}
            </div>
          </div>
        </div>

        {/* 본문 그리드: 컨테이너 폭 확장 */}
        <div className="mx-auto w-full max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* 좌: 이미지 (넓은 화면에선 9/10 칼럼) */}
            <div className="lg:col-span-8 xl:col-span-9 2xl:col-span-10">
              <MediaPanel
                  height={PANEL_HEIGHT}
                  images={allImages}
                  index={index}
                  onPrev={prev}
                  onNext={next}
                  indicator={indicator}
                  loading={loading}
                  alt={data?.name ?? "상품 이미지"}
              />
            </div>

            {/* 우: 사이드바 (3/2 칼럼) */}
            <div className="lg:col-span-4 xl:col-span-3 2xl:col-span-2 h-full">
              <DetailsSidebar
                  height={PANEL_HEIGHT}
                  productName={data?.name ?? ""}
                  statusText={statusText ?? undefined}
                  ownerNickname={data?.ownerNickname}
                  unitPrice={data?.price ?? null}
                  stock={data?.quantity ?? null}
                  isOwner={isOwner}
                  // TODO : 편집, 삭제 기능 추가
                  onEdit={() => navigate(`/my-products/edit/${data?.id}`)}
                  onDelete={() => navigate(`/my-products/delete/${data?.id}`)}
                  onBack={() => navigate("/products")}
                  onOrder={(qty) => {
                    // TODO: 주문 처리 로직
                    console.log("order", data?.id, qty);
                  }}
              />
            </div>
          </div>
        </div>

        {/* 설명: 동일한 확장 컨테이너 사용 */}
        <div className="mx-auto w-full max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12 mt-8">
          <h2 className="text-lg font-semibold mb-3">설명</h2>
          <div className="border rounded-xl p-4 min-h-24 whitespace-pre-wrap text-sm">
            {loading ? "불러오는 중..." : data?.description || "설명이 없습니다."}
          </div>
        </div>

        {/* 증명서: 동일한 컨테이너 */}
        <div className="mx-auto w-full max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12">
          <CertificateSection
              visible={canSeeCertificates}
              isOwner={isOwner}
              certVisibility={data?.certVisibility}
              urls={certificateUrls}
          />
        </div>

        {/* 에러: 동일 컨테이너 */}
        {!loading && error && (
            <div className="mx-auto w-full max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12 mt-8 border border-red-300 bg-red-50 text-red-700 rounded-xl p-4 text-sm">
              상세 정보를 불러오지 못했습니다.
            </div>
        )}
      </section>
  );
}