// src/features/product/components/products/ProductDetails.tsx
import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useProductDetails } from "./hooks/useProductDetails";
import { useImagePager } from "./hooks/useImagePager";
import { statusToLabel } from "./constants/status";
import { useMeStore } from "../../store/meStore.ts";
import { normalizeCdnUrl } from "./utils/normalizeCdnUrl";
import MediaPanel from "./components/MediaPanel";
import DetailsSidebar from "./components/DetailsSidebar";
import CertificateSection from "./components/CertificateSection";

export default function ProductDetails({ id }: { id?: string }) {
  const params = useParams();
  const effectiveId = id ?? params.id;

  const { data, loading, error} = useProductDetails(effectiveId);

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

  const priceText = useMemo(
      () =>
          typeof data?.price === "number" && !Number.isNaN(data.price)
              ? `${data!.price!.toLocaleString()} 원`
              : "—",
      [data?.price]
  );
  const statusText = useMemo(() => statusToLabel(data?.status), [data?.status]);

  const PANEL_HEIGHT = 500; // 살짝 키워서 넓어진 폭에 비율 맞춤

  return (
      <section className="relative min-h-screen overflow-y-auto">
        {/* 상단 타이틀 영역: 넓은 컨테이너 */}
        <div className="mx-auto max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12">
          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-center">
              {data?.name ?? (loading ? "로딩 중..." : error ? "상품을 찾을 수 없음" : "상품")}
            </h1>
            <div className="mt-1 text-center text-xs text-gray-400">
              {data?.updatedAt ? new Date(data.updatedAt).toLocaleString() : null}
            </div>
          </div>
        </div>

        {/* 본문 그리드: 넓은 컨테이너 + 여유 gap */}
        <div className="mx-auto max-w-[1600px] 2xl:max-w-[1800px] px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* 좌측: 이미지 패널 (넓은 화면에서 8/12 차지) */}
            <div className="lg:col-span-8">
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

            {/* 우측: 상세 사이드바 (4/12) */}
            <div className="lg:col-span-4 xl:col-span-3 2xl:col-span-2">
              <DetailsSidebar
                  height={PANEL_HEIGHT}
                  statusText={statusText}
                  priceText={priceText}
                  quantity={data?.quantity}
                  extraActions={
                    <div className="mt-2 flex gap-2">
                      <Link to="/products" className="px-3 py-1 border rounded">
                        뒤로
                      </Link>
                      <Link to="/products" className="px-3 py-1 border rounded">
                        주문
                      </Link>
                    </div>
                  }
              />
            </div>
          </div>
        </div>

        {/* 설명: 동일한 넓은 컨테이너 */}
        <div className="mx-auto max-w-[1600px] 2xl:max-w-[1800px] px-8 mt-8">
          <h2 className="text-lg font-semibold mb-3">설명</h2>
          <div className="border rounded-xl p-4 min-h-24 whitespace-pre-wrap text-sm">
            {loading ? "불러오는 중..." : data?.description || "설명이 없습니다."}
          </div>
        </div>

        {/* 증명서: 동일 컨테이너 */}
        <div className="mx-auto max-w-[1600px] 2xl:max-w-[1800px] px-8">
          <CertificateSection
              visible={canSeeCertificates}
              isOwner={isOwner}
              certVisibility={data?.certVisibility}
              urls={certificateUrls}
          />
        </div>

        {/* 에러: 동일 컨테이너 */}
        {!loading && error && (
            <div className="mx-auto max-w-[1600px] 2xl:max-w-[1800px] px-8 mt-8 border border-red-300 bg-red-50 text-red-700 rounded-xl p-4 text-sm">
              상세 정보를 불러오지 못했습니다.
            </div>
        )}
      </section>
  );
}
