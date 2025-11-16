// src/features/product/components/products/ProductEdit.tsx
import React, {ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState} from "react";
import {useNavigate, useParams} from "react-router-dom";

import {useProductDetails} from "./hooks/useProductDetails";
import {useImagePager} from "./hooks/useImagePager";
import {statusBadgeClass, statusToLabel} from "./constants/status";
import {useMeStore} from "../../store/meStore";
import {normalizeCdnUrl} from "./utils/normalizeCdnUrl";
import MediaPanel from "./MediaPanel.tsx";
import CertificateSection from "./CertificateSection.tsx";

import {EditFormState, RouteParams} from "./types/productEdit";
import {PRODUCT_MAX_PRICE, PRODUCT_MIN_PRICE, PRODUCT_PANEL_HEIGHT} from "./constants/common.ts";

import {
  apiPostPresignBatch,
  deleteToS3,
  type PresignInputItem,
  putToS3,
} from "../../../devPanel/api/files/uploads";

type ProductEditProps = {
  id?: string;
};

type PendingImage = { file: File; preview: string };

type PresignedItem = {
  key: string;
  url: string;
  headers?: Record<string, string>;
};

export default function ProductEdit({ id }: ProductEditProps) {
  const params = useParams<RouteParams>();
  const navigate = useNavigate();
  const effectiveId = id;
  const idFromParams = params.id;

  const finalId = effectiveId ?? idFromParams;

  const { data, loading, error } = useProductDetails(finalId);
  const { me, refreshMe } = useMeStore();

  const [form, setForm] = useState<EditFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // 파일 선택 input
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const certInputRef = useRef<HTMLInputElement | null>(null);

  // 어떤 이미지 인덱스를 교체하려는지 기억 (0=cover, 1~ = imageKeyList)
  const replaceIndexRef = useRef<number>(0);

  // 이미지 교체 대기(pending) 맵: index -> {file, preview}
  const [pendingImages, setPendingImages] = useState<Record<number, PendingImage>>({});

  // 증명서 교체 대기: 새로운 파일 세트로 교체(없으면 유지)
  const [pendingCerts, setPendingCerts] = useState<File[]>([]);

  // 단순 다중 선택 핸들러(예비)
  const onChangeImages = (e: ChangeEvent<HTMLInputElement>) => {
    const fs = Array.from(e.target.files ?? []).filter((f) => f && f.size > 0);
    if (!fs.length) return;
    // 기본 설계는 "이미지 클릭 → 하나 선택"이므로 첫 번째만 사용
    const file = fs[0];
    const preview = URL.createObjectURL(file);
    setPendingImages((prev) => ({
      ...prev,
      [replaceIndexRef.current]: { file, preview },
    }));
  };

  const onChangeCerts = (e: ChangeEvent<HTMLInputElement>) => {
    const fs = Array.from(e.target.files ?? []).filter((f) => f && f.size > 0);
    setPendingCerts(fs);
  };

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

  // 미리보기: pendingImages에 존재하는 index는 그 프리뷰로 덮어씀
  const displayImages = useMemo(() => {
    const clone = [...allImages];
    for (const [k, v] of Object.entries(pendingImages)) {
      const i = Number(k);
      clone[i] = v.preview;
    }
    return clone;
  }, [allImages, pendingImages]);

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

  // 이미지 클릭 시: 교체 대상 index를 기억하고 file input 오픈
  const onImageClick = (clickedIndex: number) => {
    if (!isOwner) return;
    replaceIndexRef.current = clickedIndex;
    imageInputRef.current?.click();
  };

  // 파일 input에 연결되는 콜백 (MediaPanel onClick -> input.onChange)
  const onSelectImage = (e: ChangeEvent<HTMLInputElement>) => {
    onChangeImages(e); // 위에서 pendingImages에 저장 + 미리보기 생성
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form || !finalId || !isOwner) return;

    try {
      setSaving(true);
      setSaveError(null);

      let nextCoverKey = data?.coverImageKey ?? null;
      let nextImageKeyList = [...(data?.imageKeyList ?? [])];
      let nextCertKeyList = [...(data?.certificateKeyList ?? [])];

      // 1) presign 대상 만들기
      const presignItems: PresignInputItem[] = [];

      // (이미지 교체분)
      for (const [k, v] of Object.entries(pendingImages)) {
        presignItems.push({
          filename: v.file.name,
          size: v.file.size,
          mimeType: v.file.type || "application/octet-stream",
          type: "product-image",
          productName: data?.name ?? undefined,
        });
        console.log(k);
      }

      // (증명서 교체분)
      if (pendingCerts.length > 0) {
        for (const f of pendingCerts) {
          presignItems.push({
            filename: f.name,
            size: f.size,
            mimeType: f.type || "application/octet-stream",
            type: "product-cert",
            productName: data?.name ?? undefined,
          });
        }
      }

      let presigned: PresignedItem[] = [];

      if (presignItems.length > 0) {
        const resp = await apiPostPresignBatch(presignItems); // { ok, presigned }
        if (!resp || !resp.ok) {
          throw new Error("업로드 URL 생성 실패");
        }

        // 일부 API는 resp.data.presigned 형태일 수도 있으니 방어적으로 처리
        presigned =
            (resp.data?.presigned as PresignedItem[] | undefined) ?? [];
      }

      let pi = 0;

      // (a) 이미지 교체 업로드
      for (const [k, v] of Object.entries(pendingImages)) {
        const i = Number(k);
        const p = presigned[pi++];
        if (!p) throw new Error("이미지 presign 응답 누락");

        await putToS3(p.url, v.file, p.headers);

        const oldKey = i === 0 ? nextCoverKey : nextImageKeyList[i - 1];
        if (i === 0) nextCoverKey = p.key;
        else nextImageKeyList[i - 1] = p.key;

        if (oldKey) await deleteToS3(oldKey);
      }

      // (b) 증명서 교체 업로드
      if (pendingCerts.length > 0) {
        for (const old of nextCertKeyList) {
          if (old) await deleteToS3(old);
        }
        const newCertKeys: string[] = [];
        for (let c = 0; c < pendingCerts.length; c++) {
          const file = pendingCerts[c];
          const p = presigned[pi++];
          if (!p) throw new Error("증명서 presign 응답 누락");

          await putToS3(p.url, file, p.headers);
          newCertKeys.push(p.key);
        }
        nextCertKeyList = newCertKeys;
        console.log(nextCertKeyList);
      }

      // …(이하 apiUpdateProduct 호출 및 네비게이션은 그대로)
    } catch (err: any) {
      setSaveError(err?.message || "상품 수정 중 오류 발생");
    } finally {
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
            {/* 좌측 이미지 – 2:1 비율의 2 부분 (8/12) */}
            <div className="lg:col-span-8 xl:col-span-8 2xl:col-span-8">
              <MediaPanel
                  height={PRODUCT_PANEL_HEIGHT}
                  images={displayImages}
                  index={index}
                  onPrev={prev}
                  onNext={next}
                  indicator={indicator}
                  loading={loading}
                  alt={data?.name ?? "상품 이미지"}
                  onClick={() => onImageClick(index)}
              />
            </div>

            {/* 숨김 파일 입력(이미지 교체용) */}
            <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onSelectImage}
            />

            {/* 우측 폼 – 2:1 비율의 1 부분 (4/12) */}
            <div className="lg:col-span-4 xl:col-span-4 2xl:col-span-4 h-full">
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
                    />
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

                  {/* ▼ 증명서 수정 섹션(세션 형태) */}
                  <div className="mt-2 border-t pt-3">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-semibold">증명서 수정</div>
                      <button
                          type="button"
                          className="px-2 py-1 border rounded text-xs"
                          onClick={() => certInputRef.current?.click()}
                          disabled={!isOwner || saving}
                      >
                        파일 선택
                      </button>
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      {pendingCerts.length > 0
                          ? `${pendingCerts.length}개 선택됨 (저장 시 기존 증명서 전체가 새 파일로 교체됩니다)`
                          : "선택하지 않으면 기존 증명서 유지"}
                    </div>
                    <input
                        ref={certInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={onChangeCerts}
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

        {/* 기존 증명서 뷰(읽기) - 편집은 위의 세션에서 선택 */}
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
