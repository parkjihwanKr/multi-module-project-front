// src/features/devPanel/components/products/ProductEdit.tsx
import {ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {useProductDetails} from "./hooks/useProductDetails";
import {useImagePager} from "./hooks/useImagePager";
import {statusBadgeClass, statusToLabel} from "./constants/status";
import {useMeStore} from "../../store/meStore";
import {normalizeCdnUrl} from "./utils/normalizeCdnUrl";
import MediaPanel from "./MediaPanel";
import CertificateSection from "./CertificateSection";

import {EditFormState, RouteParams} from "./types/productEdit";
import {PRODUCT_MAX_PRICE, PRODUCT_MIN_PRICE, PRODUCT_PANEL_HEIGHT} from "./constants/common";

import {
  apiPostPresignBatch,
  type PresignInputItem,
  putToS3,
} from "../../../devPanel/api/files/uploads";
import { apiUpdateProduct } from "../../api/products/products";

// presign 응답 언랩 후 사용할 로컬 타입
type PresignedItem = {
  key: string;
  url: string;
  headers?: Record<string, string>;
};

type ProductEditProps = { id?: string };
type PendingImage = { file: File; preview: string };

export default function ProductEdit({ id }: ProductEditProps) {
  const params = useParams<RouteParams>();
  const navigate = useNavigate();
  const finalId = id ?? params.id;

  const { data, loading} = useProductDetails(finalId);
  const { me, refreshMe } = useMeStore();

  const [form, setForm] = useState<EditFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const certInputRef = useRef<HTMLInputElement | null>(null);
  const replaceIndexRef = useRef<number>(0);

  const [pendingImages, setPendingImages] = useState<Record<number, PendingImage>>({});
  const [pendingCerts, setPendingCerts] = useState<File[]>([]);

  // 2) 역할 동기화
  useEffect(() => {
    if (!me) refreshMe().catch(() => void 0);
  }, [me, refreshMe]);

  const onChangeImages = (e: ChangeEvent<HTMLInputElement>) => {
    const fs = Array.from(e.target.files ?? []).filter((f) => f && f.size > 0);
    if (!fs.length) return;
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

  const coverArg = useMemo(() => {
    const url = normalizeCdnUrl(data?.coverImageUrl);
    if (url) return url;
    const key = data?.coverImageKey;
    return key ? normalizeCdnUrl(key) : "";
  }, [data?.coverImageUrl, data?.coverImageKey]);

  const imagesArg = useMemo(() => {
    const urls = (data?.imageUrls ?? []).map(normalizeCdnUrl).filter(Boolean) as string[];
    if (urls.length > 0) return urls;
    return (data?.imageKeyList ?? []).map(normalizeCdnUrl).filter(Boolean) as string[];
  }, [data?.imageUrls, data?.imageKeyList]);

  const certificateUrls = useMemo(() => {
    const urls = (data?.certificateUrls ?? []).map(normalizeCdnUrl).filter(Boolean) as string[];
    if (urls.length > 0) return urls;
    return (data?.certificateKeyList ?? []).map(normalizeCdnUrl).filter(Boolean) as string[];
  }, [data?.certificateUrls, data?.certificateKeyList]);

  const { allImages, index, prev, next, indicator } = useImagePager(coverArg, imagesArg);

  const displayImages = useMemo(() => {
    const clone = [...allImages];
    for (const [k, v] of Object.entries(pendingImages)) {
      const i = Number(k);
      clone[i] = v.preview;
    }
    return clone;
  }, [allImages, pendingImages]);

  useEffect(() => {
    if (!data) return;
    setForm({
      name: data.name ?? "",
      description: data.description ?? "",
      price: data.price ?? 0,
      quantity: data.quantity ?? 0,
      certVisibility: data.certVisibility ?? false,
    });
  }, [data]);

  const isOwner = data?.isOwner ?? false;

  const handleChange =
      (key: keyof EditFormState) =>
          (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            const v = e.target.type === "checkbox"
                ? (e.target as HTMLInputElement).checked
                : e.target.value;
            setForm((prev) => ({ ...(prev ?? ({} as EditFormState)), [key]: e.target.type === "number" ? Number(v) : v }));
          };

  const onClickReplaceImage = (i: number) => () => {
    replaceIndexRef.current = i;
    imageInputRef.current?.click();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form || !finalId) return;
    if (!isOwner) {
      setSaveError("본인이 등록한 상품만 수정할 수 있습니다.");
      return;
    }

    setSaveError(null);
    setSaving(true);

    try {
      let nextCoverKey = data?.coverImageKey ?? null;
      let nextImageKeyList = [...(data?.imageKeyList ?? [])];
      let nextCertKeyList = [...(data?.certificateKeyList ?? [])];

      // (a) 이미지 교체 업로드
      const pendingEntries = Object.entries(pendingImages);

      if (pendingEntries.length > 0) {
        // presign 입력: index는 여기선 필요 없으므로 값만 사용 → rawIndex 미사용 경고 제거
        const presignItems: PresignInputItem[] = pendingEntries.map(([, { file }]) => ({
          filename: file.name,
          size: file.size,
          mimeType: file.type || "image/*",
          type: "product-image",
          productName: form.name,
        }));

        const presignResp = await apiPostPresignBatch(presignItems);
        if (!presignResp.ok || !presignResp.data?.ok) {
          throw new Error(presignResp?.statusText || "이미지 presign 실패");
        }
        const presigned: PresignedItem[] =
            presignResp.data.presigned.map((p: any) => ({
              key: p.key,
              url: p.url,
              headers: p.headers,
            }));

        // 업로드 및 키 반영
        let pi = 0;
        for (const [rawIndex, { file }] of pendingEntries) {
          const i = Number(rawIndex);
          const p = presigned[pi++];
          if (!p) throw new Error("이미지 presign 응답 누락");
          await putToS3(p.url, file, p.headers);
          if (i === 0) nextCoverKey = p.key;
          else nextImageKeyList[i - 1] = p.key;
        }
      }

      // (b) 증명서 교체 업로드(전부 교체)
      if (pendingCerts.length > 0) {
        const presignItems: PresignInputItem[] = pendingCerts.map((file) => ({
          filename: file.name,
          size: file.size,
          mimeType: file.type || "application/pdf",
          type: "product-cert",
          productName: form.name,
        }));

        const presignResp = await apiPostPresignBatch(presignItems);
        if (!presignResp.ok || !presignResp.data?.ok) {
          throw new Error(presignResp?.statusText || "증명서 presign 실패");
        }
        const presigned: PresignedItem[] =
            presignResp.data.presigned.map((p: any) => ({
              key: p.key,
              url: p.url,
              headers: p.headers,
            }));

        const newCertKeys: string[] = [];
        for (let c = 0; c < pendingCerts.length; c++) {
          const file = pendingCerts[c];
          const p = presigned[c];
          if (!p) throw new Error("증명서 presign 응답 누락");
          await putToS3(p.url, file, p.headers);
          newCertKeys.push(p.key);
        }
        nextCertKeyList = newCertKeys;
      }

      // (c) 서버 PATCH 호출
      const payload: any = {
        name: form.name,
        description: form.description,
        price: form.price,
        quantity: form.quantity,
        coverImageKey: nextCoverKey,
        imageKeyList: nextImageKeyList,
        certificateKeyList: nextCertKeyList,
        ...(typeof form.certVisibility === "boolean" ? { isCertVisibility: form.certVisibility } : {}),
      };

      const resp = await apiUpdateProduct(finalId, payload);
      if (!resp?.ok) {
        throw new Error("상품 업데이트 실패");
      }

      navigate(`/products/${finalId}`);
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
        <div className="mx-auto w-full max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12">
          <div className="mb-4">
            <h1 className="text-2xl md:text-3xl font-extrabold">상품 편집</h1>
            {!!data?.status && (
                <div className="mt-2">
              <span
                  className={[
                    "px-2 py-0.5 border rounded text-xs font-medium",
                    statusBadgeClass(data.status),
                  ].join(" ")}
                  title={data.status || ""}
              >
                {statusToLabel(data.status)}
              </span>
                </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* 좌: 미디어 패널 */}
            <div>
              <MediaPanel
                  height={PRODUCT_PANEL_HEIGHT}
                  images={displayImages}
                  index={index}
                  onPrev={prev}
                  onNext={next}
                  indicator={indicator}
                  loading={loading}
                  alt={data?.name ?? "상품 이미지"}
                  // onClickReplaceImage 제거: MediaPanel Props에 없음
              />

              <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onChangeImages}
                  disabled={!isOwner || saving}
              />

              <CertificateSection
                  visible={isOwner || !!data?.certVisibility}
                  isOwner={isOwner}
                  certVisibility={data?.certVisibility ?? false}
                  urls={certificateUrls}
              />

              <input
                  ref={certInputRef}
                  type="file"
                  accept="application/pdf,image/*"
                  multiple
                  className="hidden"
                  onChange={onChangeCerts}
                  disabled={!isOwner || saving}
              />
            </div>

            {/* 우: 기본 정보 */}
            <div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">상품명</label>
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
                  <label className="block text-xs font-semibold mb-1">가격</label>
                  <input
                      type="number"
                      min={PRODUCT_MIN_PRICE}
                      max={PRODUCT_MAX_PRICE}
                      value={form?.price ?? 0}
                      onChange={handleChange("price")}
                      className="w-full border rounded px-3 py-2 text-sm"
                      disabled={!isOwner || saving}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">수량</label>
                  <input
                      type="number"
                      min={0}
                      value={form?.quantity ?? 0}
                      onChange={handleChange("quantity")}
                      className="w-full border rounded px-3 py-2 text-sm"
                      disabled={!isOwner || saving}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">설명</label>
                  <textarea
                      value={form?.description ?? ""}
                      onChange={handleChange("description")}
                      className="w-full border rounded px-3 py-2 text-sm min-h-[120px]"
                      disabled={!isOwner || saving}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                      id="certVisibility"
                      type="checkbox"
                      checked={!!form?.certVisibility}
                      onChange={handleChange("certVisibility")}
                      disabled={!isOwner || saving}
                  />
                  <label htmlFor="certVisibility" className="text-sm">증명서 공개</label>
                </div>

                {saveError && <div className="text-red-600 text-sm">{saveError}</div>}

                <div className="flex gap-2">
                  <button
                      type="submit"
                      className="px-4 py-2 rounded bg-black text-white disabled:opacity-50"
                      disabled={!isOwner || saving}
                  >
                    {saving ? "저장 중..." : "저장"}
                  </button>
                  <button
                      type="button"
                      className="px-4 py-2 rounded border"
                      onClick={handleCancel}
                      disabled={saving}
                  >
                    취소
                  </button>
                  {/* 이미지 교체 트리거 버튼(선택): 첫(커버) 이미지 교체 */}
                  <button
                      type="button"
                      className="px-4 py-2 rounded border"
                      onClick={onClickReplaceImage(0)}
                      disabled={!isOwner || saving}
                  >
                    대표 이미지 교체
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </section>
  );
}
