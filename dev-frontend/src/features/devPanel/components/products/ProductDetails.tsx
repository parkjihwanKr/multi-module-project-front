// src/features/product/components/ProductDetails.tsx
import React, { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useProductDetails } from "./hooks/useProductDetails";
import { useImagePager } from "./hooks/useImagePager";
import { toPublicUrl } from "./lib/toPublicUrl";

function LabeledRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
      <div className="flex justify-between py-1 text-sm">
        <span className="text-gray-500">{label}</span>
        <span className="font-medium">{children}</span>
      </div>
  );
}

export default function ProductDetails({ id }: { id?: string }) {
  // props.id가 없으면 라우트 파라미터(:id) 사용
  const params = useParams();
  const effectiveId = id ?? params.id;

  const { data, loading, error, reload } = useProductDetails(effectiveId);

  // 1) 서버가 imageUrls를 주면 우선 사용, 없으면 imageKeyList를 URL로 변환하여 사용
  const imagesArg = useMemo(() => {
    if ((data?.imageUrls?.length ?? 0) > 0) return data!.imageUrls!;
    if ((data?.imageKeyList?.length ?? 0) > 0) {
      return (data!.imageKeyList!).map((k) => toPublicUrl(k)).filter(Boolean) as string[];
    }
    return [];
  }, [data?.imageUrls, data?.imageKeyList]);

  // 2) 커버는 coverImageUrl 우선, 없으면 coverImageKey를 변환
  const coverArg = data?.coverImageUrl ?? toPublicUrl(data?.coverImageKey);

  // 3) 커버 + 리스트 → 중복 제거하여 캐러셀에 공급
  const { allImages, index, prev, next, indicator } = useImagePager(coverArg, imagesArg);

  // 4) 가격 포맷팅
  const priceText = useMemo(
      () =>
          typeof data?.price === "number" && !Number.isNaN(data.price)
              ? `${data!.price!.toLocaleString()} 원`
              : "—",
      [data?.price]
  );

  // 5) 증명서 URL 목록(없으면 key→URL 변환)
  const certificateUrls = useMemo(() => {
    if ((data?.certificateUrls?.length ?? 0) > 0) return data!.certificateUrls!;
    if ((data?.certificateKeyList?.length ?? 0) > 0) {
      return (data!.certificateKeyList!).map((k) => toPublicUrl(k)).filter(Boolean) as string[];
    }
    return [];
  }, [data?.certificateUrls, data?.certificateKeyList]);

  const PANEL_HEIGHT = 356;

  return (
      <div className="max-w-6xl mx-auto p-4">
        {/* 제목/업데이트 시각 */}
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-center">
            {data?.name ?? (loading ? "로딩 중..." : error ? "상품을 찾을 수 없음" : "상품")}
          </h1>
          <div className="mt-1 text-center text-xs text-gray-400">
            {data?.updatedAt ? new Date(data.updatedAt).toLocaleString() : null}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Left: Image Carousel */}
          <div className="md:col-span-7">
            <div
                className="relative w-full border rounded-lg overflow-hidden bg-black/5"
                style={{ height: PANEL_HEIGHT }}
            >
              {loading ? (
                  <div className="w-full h-full animate-pulse" />
              ) : allImages.length > 0 ? (
                  <>
                    <img
                        src={allImages[index]}
                        alt={data?.name ?? "상품 이미지"}
                        className="w-full h-full object-cover"
                    />
                    <button
                        aria-label="이전 이미지"
                        onClick={prev}
                        className="absolute left-2 top-1/2 -translate-y-1/2 px-3 py-2 rounded border bg-white/70 hover:bg-white transition"
                    >
                      {"<"}
                    </button>
                    <button
                        aria-label="다음 이미지"
                        onClick={next}
                        className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-2 rounded border bg-white/70 hover:bg-white transition"
                    >
                      {">"}
                    </button>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs bg-black/50 text-white px-2 py-1 rounded">
                      {indicator}
                    </div>
                  </>
              ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500">
                    이미지 없음
                  </div>
              )}
            </div>
          </div>

          {/* Right: Info Panel */}
          <div className="md:col-span-5">
            <div className="border rounded-xl p-3 flex flex-col gap-2" style={{ height: PANEL_HEIGHT }}>
              <div className="flex items-center justify-between">
                <LabeledRow label="상태">{data?.status ?? "—"}</LabeledRow>
              </div>
              <LabeledRow label="가격">{priceText}</LabeledRow>
              <LabeledRow label="수량">{data?.quantity ?? "—"}</LabeledRow>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2">설명</h2>
          <div className="border rounded-xl p-3 min-h-24 whitespace-pre-wrap text-sm">
            {loading ? "불러오는 중..." : data?.description || "설명이 없습니다."}
          </div>
        </div>

        {/* Certificates */}
        {certificateUrls.length > 0 && (
            <div className="mt-6">
              <h2 className="text-lg font-semibold mb-2">증명서</h2>
              <ul className="list-disc pl-6 space-y-1 text-sm">
                {certificateUrls.map((u, i) => (
                    <li key={i}>
                      <a className="underline hover:opacity-80" href={u} target="_blank" rel="noreferrer">
                        증명서 {i + 1}
                      </a>
                    </li>
                ))}
              </ul>
            </div>
        )}

        {/* Comments (placeholder) */}
        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2">댓글</h2>
          <div className="border rounded-xl p-3">{/* 향후 댓글 컴포넌트 삽입 */}</div>
        </div>

        {/* 에러 배너 */}
        {!loading && error && (
            <div className="mt-6 border border-red-300 bg-red-50 text-red-700 rounded-xl p-3 text-sm">
              상세 정보를 불러오지 못했습니다.
              <div className="mt-2 flex gap-2">
                <button className="px-3 py-1 border rounded" onClick={reload}>
                  다시 시도
                </button>
                <Link to="/products" className="px-3 py-1 border rounded">
                  목록으로
                </Link>
              </div>
            </div>
        )}
      </div>
  );
}
