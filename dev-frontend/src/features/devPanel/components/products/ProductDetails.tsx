// src/features/product/components/ProductDetails.tsx
import React, {useEffect, useMemo} from "react";
import {Link, useParams} from "react-router-dom";
import {useProductDetails} from "./hooks/useProductDetails";
import {useImagePager} from "./hooks/useImagePager";
import {statusToLabel} from "./constants/status";
import {useMeStore} from "../../store/meStore.ts";

// === 이미지 URL 정규화 유틸 (이 파일 내부에서 보강) =======================
// - 절대 URL 이더라도 dev.baegobiseu.com / *.cloudfront.net / cdn.* 면 /public/ 제거
// - 키(public/...)면 base 붙여서 /users/... 로 전환
function normalizeCdnUrl(input?: string | null): string | null {
  if (!input) return null;

  const base =
      (import.meta as any)?.env?.VITE_PUBLIC_ASSET_BASE?.trim() ||
      "https://dev.baegobiseu.com";

  const isCdnHost = (h: string) =>
      /(^|\.)baegobiseu\.com$/i.test(h) ||
      /cloudfront\.net$/i.test(h) ||
      /^cdn\./i.test(h);

  // 절대 URL인 경우
  if (/^https?:\/\//i.test(input)) {
    try {
      const url = new URL(input);
      if (isCdnHost(url.hostname)) {
        url.pathname = url.pathname.replace(/^\/+public\//, "/");
      }
      return url.toString();
    } catch {
      // URL 파싱 실패 시 그대로 반환
      return input;
    }
  }

  // 키 문자열인 경우 (앞 슬래시 제거 → public/ 제거 → base 부착)
  let key = String(input).replace(/^\/+/, "");
  if (key.startsWith("public/")) key = key.replace(/^public\//, "");
  return `${base}/${key}`;
}

function LabeledRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
      <div className="flex justify-between py-1 text-sm">
        <span className="text-gray-500">{label}</span>
        <span className="font-medium">{children}</span>
      </div>
  );
}

export default function ProductDetails({ id }: { id?: string }) {
  const params = useParams();
  const effectiveId = id ?? params.id;
  const { data, loading, error, reload }
      = useProductDetails(effectiveId);

  // me 로드 (비어 있을 때만 1회)
  const { me, refreshMe } = useMeStore();
  useEffect(() => {
    if (!me) refreshMe().catch(() => void 0);
    // 로깅 테스트
    console.log("me", me);
    console.log("product", data);
  }, [me, refreshMe]);

  // 소유자/표시가능 여부 계산 (렌더 단계에서)
  const ownerNickname
      = (data as any)?.ownerNickname ?? (data as any)?.ownerNickname;
  const isOwner = (me?.nickname === ownerNickname);
  const canSeeCertificates = isOwner || !!data?.certVisibility;

  // cover 이미지
  const coverArg = useMemo(() => {
    return normalizeCdnUrl(data?.coverImageUrl ?? data?.coverImageKey ?? null);
  }, [data?.coverImageUrl, data?.coverImageKey]);

  // 상세 이미지들
  const imagesArg = useMemo(() => {
    const urls = (data?.imageUrls ?? [])
    .map((u) => normalizeCdnUrl(u))
    .filter(Boolean) as string[];
    if (urls.length > 0) return urls;

    return (data?.imageKeyList ?? [])
    .map((k) => normalizeCdnUrl(k))
    .filter(Boolean) as string[];
  }, [data?.imageUrls, data?.imageKeyList]);

  // 증명서
  const certificateUrls = useMemo(() => {
    const urls = (data?.certificateUrls ?? [])
    .map((u) => normalizeCdnUrl(u))
    .filter(Boolean) as string[];
    if (urls.length > 0) return urls;

    return (data?.certificateKeyList ?? [])
    .map((k) => normalizeCdnUrl(k))
    .filter(Boolean) as string[];
  }, [data?.certificateUrls, data?.certificateKeyList]);

  const { allImages, index, prev, next, indicator } = useImagePager(coverArg, imagesArg);

  const priceText = useMemo(
      () =>
          typeof data?.price === "number" && !Number.isNaN(data.price)
              ? `${data!.price!.toLocaleString()} 원`
              : "—",
      [data?.price]
  );
  const statusText = useMemo(() => statusToLabel(data?.status), [data?.status]);

  const PANEL_HEIGHT = 356;

  return (
      <>
        <div className="relative min-h-screen overflow-y-auto">
          <div className="mb-4">
            <h1 className="text-2xl font-bold text-center">
              {data?.name ?? (loading ? "로딩 중..." : error ? "상품을 찾을 수 없음" : "상품")}
            </h1>
            <div className="mt-1 text-center text-xs text-gray-400">
              {data?.updatedAt ? new Date(data.updatedAt).toLocaleString() : null}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-7">
              <div
                  className="relative w-full border rounded-lg overflow-hidden bg-black/5"
                  style={{height: PANEL_HEIGHT}}
              >
                {loading ? (
                    <div className="w-full h-full animate-pulse"/>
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
                      <div
                          className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs bg-black/50 text-white px-2 py-1 rounded">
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

            <div className="md:col-span-5">
              <div className="border rounded-xl p-3 flex flex-col gap-2"
                   style={{height: PANEL_HEIGHT}}>
                <LabeledRow label="상태">{statusText}</LabeledRow>
                <LabeledRow label="가격">{priceText}</LabeledRow>
                <LabeledRow label="수량">{data?.quantity ?? "—"}</LabeledRow>

                <div className="mt-auto flex gap-2">
                  <button className="flex-1 px-3 py-2 border rounded hover:shadow" onClick={reload}>
                    새로고침
                  </button>
                  <Link to="/products" className="flex-1">
                    <div className="w-full px-3 py-2 border rounded text-center hover:shadow">목록
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 설명 */}
          <div className="mt-6">
            <h2 className="text-lg font-semibold mb-2">설명</h2>
            <div className="border rounded-xl p-3 min-h-24 whitespace-pre-wrap text-sm">
              {loading ? "불러오는 중..." : data?.description || "설명이 없습니다."}
            </div>
          </div>

          {/* 증명서: 소유자는 항상 볼 수 있음, 비소유자는 공개(true)일 때만 */}
          {canSeeCertificates && certificateUrls.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-lg font-semibold">증명서</h2>
                  {!isOwner && !data?.certVisibility && (
                      <span className="text-xs text-gray-500">현재 비공개</span>
                  )}
                </div>
                <ul className="list-disc pl-6 space-y-1 text-sm">
                  {certificateUrls.map((u, i) => (
                      <li key={i}>
                        <a className="underline hover:opacity-80" href={u} target="_blank"
                           rel="noreferrer">
                          증명서 {i + 1}
                        </a>
                      </li>
                  ))}
                </ul>
              </div>
          )}

          {!loading && error && (
              <div
                  className="mt-6 border border-red-300 bg-red-50 text-red-700 rounded-xl p-3 text-sm">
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
      </>
  );
}
