// src/features/product/components/products/ProductEdit.tsx
import React, {useEffect, useMemo, useState} from "react";
import {useNavigate, useParams} from "react-router-dom";

import {useProductDetails} from "./hooks/useProductDetails";
import {useImagePager} from "./hooks/useImagePager";
import {statusBadgeClass, statusToLabel} from "./constants/status";
import {useMeStore} from "../../store/meStore";
import {normalizeCdnUrl} from "./utils/normalizeCdnUrl";
import MediaPanel from "./MediaPanel.tsx";
import CertificateSection from "./CertificateSection.tsx";
import {apiUpdateProduct} from "../../api/products/products";

import {EditFormState, RouteParams} from "./types/productEdit";
import {PRODUCT_MAX_PRICE, PRODUCT_MIN_PRICE, PRODUCT_PANEL_HEIGHT} from "./constants/common.ts";

type ProductEditProps = {
  id?: string;
};

export default function ProductEdit({ id }: ProductEditProps) {
  const params = useParams<RouteParams>();
  const navigate = useNavigate();
  const effectiveId = id;
  const idFromParams = params.id;

  const finalId = effectiveId ?? idFromParams;

  const { data, loading, error }
      = useProductDetails(finalId);
  const { me, refreshMe } = useMeStore();

  const [form, setForm] = useState<EditFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!me) refreshMe().catch(() => void 0);
  }, [me, refreshMe]);

  // 상세 데이터가 들어오면 폼 초기화
  useEffect(() => {
    if (!data) return;
    setForm({
      name: data.name ?? "",
      description: data.description ?? "",
      price: data.price ?? 0,
      quantity: data.quantity ?? 0,
    });
  }, [data]);

  const isOwner = !!data?.isOwner;
  const canSeeCertificates = isOwner || !!data?.certVisibility;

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

  const statusText = statusToLabel(data?.status);

  const handleChange =
      (field: keyof EditFormState) =>
          (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            if (!form) return;
            const value =
                field === "price" || field === "quantity"
                    ? Number(e.target.value || 0)
                    : e.target.value;
            setForm({ ...form, [field]: value });
          };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!finalId || !form) return;
    if (!isOwner) return;

    setSaving(true);
    setSaveError(null);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        price: Number(form.price) || 0,
        quantity: Number(form.quantity) || 0,
        coverImageKey: data?.coverImageKey ?? null,
        imageKeyList: data?.imageKeyList ?? [],
        certificateKeyList: data?.certificateKeyList ?? [],
      };

      const resp = await apiUpdateProduct(finalId, payload);
      if (!resp.ok) {
        setSaveError("상품 수정에 실패했습니다.");
        setSaving(false);
        return;
      }

      navigate(`/products/${finalId}`);
    } catch (err: any) {
      setSaveError(err?.message || "상품 수정 중 오류가 발생했습니다.");
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (finalId) navigate(`/products/${finalId}`);
    else navigate(-1);
  };

  return (
      <section className="relative min-h-screen overflow-y-auto">
        {/* 상단 타이틀 */}
        <div className="mx-auto w-full max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12">
          <div className="mb-4">
            <h1 className="text-2xl md:text-3xl font-bold text-center">
              {data?.name
                  ? `상품 편집 - ${data.name}`
                  : loading
                      ? "로딩 중..."
                      : error
                          ? "상품을 찾을 수 없음"
                          : "상품 편집"}
            </h1>
            <div className="mt-1 text-center text-xs text-gray-400">
              {data?.updatedAt ? new Date(data.updatedAt).toLocaleString() : null}
            </div>
          </div>
        </div>

        {/* 본문 그리드 */}
        <div className="mx-auto w-full max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* 좌측 이미지 */}
            <div className="lg:col-span-8 xl:col-span-9 2xl:col-span-10">
              <MediaPanel
                  height={PRODUCT_PANEL_HEIGHT}
                  images={allImages}
                  index={index}
                  onPrev={prev}
                  onNext={next}
                  indicator={indicator}
                  loading={loading}
                  alt={data?.name ?? "상품 이미지"}
              />
            </div>

            {/* 우측 폼 */}
            <div className="lg:col-span-4 xl:col-span-3 2xl:col-span-2 h-full">
              <div className="h-full border rounded-xl p-4 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-gray-400 mb-1">상태</div>
                    <span
                        className={[
                          "px-2 py-0.5 border rounded text-xs font-bold",
                          statusBadgeClass(statusText),
                        ].join(" ")}
                        title={data?.status || ""}
                    >
                    </span>
                  </div>
                </div>

                {!isOwner && !loading ? (
                    <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                      이 상품을 수정할 권한이 없습니다.
                    </div>
                ) : null}

                {saveError && (
                    <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">
                      {saveError}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="flex-1 flex flex-col gap-3 text-sm"
                >
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      상품명
                    </label>
                    <input
                        type="text"
                        value={form?.name ?? ""}
                        onChange={handleChange("name")}
                        className="w-full border rounded px-3 py-2 text-sm"
                        required
                        disabled={!isOwner || saving}
                    />
                  </div>

                  <div>
                    {/* 최소 가격 : 500, 최대 가격 : 100,000,000*/}
                    <label className="block text-xs font-semibold mb-1">
                      가격
                    </label>
                    <input
                        type="number"
                        min={PRODUCT_MIN_PRICE}
                        max={PRODUCT_MAX_PRICE}
                        value={form?.price ?? 0}
                        onChange={handleChange("price")}
                        className="w-full border rounded px-3 py-2 text-sm"
                        required
                        disabled={!isOwner || saving}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      수량
                    </label>
                    <input
                        type="number"
                        min={0}
                        value={form?.quantity ?? 0}
                        onChange={handleChange("quantity")}
                        className="w-full border rounded px-3 py-2 text-sm"
                        required
                        disabled={!isOwner || saving}
                    />
                  </div>

                  <div className="flex-1 flex flex-col">
                    <label className="block text-xs font-semibold mb-1">
                      설명
                    </label>
                    <textarea
                        value={form?.description ?? ""}
                        onChange={handleChange("description")}
                        className="w-full border rounded px-3 py-2 text-sm flex-1 min-h-[120px]"
                        disabled={!isOwner || saving}
                    />
                  </div>

                  <div className="mt-2 flex justify-end gap-2">
                    <button
                        type="submit"
                        disabled={!isOwner || saving}
                        className="px-4 py-2 rounded text-xs font-semibold border bg-black text-white disabled:opacity-60"
                    >
                      {saving ? "저장 중..." : "수정 요청 보내기"}
                    </button>
                    <button
                        type="button"
                        onClick={handleCancel}
                        className="px-3 py-2 border rounded text-xs"
                    >
                      취소
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12 mt-8">
          <CertificateSection
              visible={canSeeCertificates}
              isOwner={isOwner}
              certVisibility={data?.certVisibility}
              urls={certificateUrls}
          />
        </div>

        {!loading && error && (
            <div className="mx-auto w-full max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12 mt-8 border border-red-300 bg-red-50 text-red-700 rounded-xl p-4 text-sm">
              상세 정보를 불러오지 못했습니다.
            </div>
        )}
      </section>
  );
}
