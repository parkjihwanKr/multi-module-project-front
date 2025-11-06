// File: src/features/product/components/ProductDetails.tsx
import React from "react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

// ==== Types ====
export type ProductDetailsData = {
  id: string;
  name: string;
  description?: string | null;
  price?: number | null;
  quantity?: number | null;
  status?: string | null;
  // display-ready URLs; backend may return keys too; map to URLs in FE as needed
  coverImageUrl?: string | null;
  imageUrls?: string[]; // full gallery
  certificateUrls?: string[]; // optional, public or gated
  // raw keys if needed
  coverImageKey?: string | null;
  imageKeyList?: string[];
  certificateKeyList?: string[];
  // timestamps
  createdAt?: number;
  updatedAt?: number;
};

// ==== API layer (minimal) ====
// Adjust to your project's request helpers.
async function apiGetProductDetails(id: string): Promise<{ ok: boolean; data?: ProductDetailsData; error?: string }>{
  try {
    // Backend example (based on your logs): POST /v1/products/one { id }
    const resp = await fetch("/v1/products/one", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ id }),
    });
    if (!resp.ok) {
      const msg = await resp.text().catch(() => resp.statusText);
      return { ok: false, error: msg || `HTTP ${resp.status}` };
    }
    const json = await resp.json();

    // Expect shape from backend; normalize to ProductDetailsData
    // If backend returns keys, translate to public URLs here.
    const toPublicUrl = (key?: string | null) => (key ? `https://dev.baegobiseu.com/${key}` : null);

    const it = json?.item ?? json; // tolerate {item: {...}} or raw
    const data: ProductDetailsData = {
      id: it.id,
      name: it.name,
      description: it.description ?? null,
      price: it.price ?? null,
      quantity: it.quantity ?? null,
      status: it.status ?? null,
      coverImageKey: it.coverImageKey ?? null,
      imageKeyList: it.imageKeyList ?? [],
      certificateKeyList: it.certificateKeyList ?? [],
      coverImageUrl: toPublicUrl(it.coverImageKey ?? null),
      imageUrls: (it.imageKeyList ?? []).map((k: string) => toPublicUrl(k)!).filter(Boolean),
      certificateUrls: (it.certificateKeyList ?? []).map((k: string) => toPublicUrl(k)!).filter(Boolean),
      createdAt: it.createdAt,
      updatedAt: it.updatedAt,
    };

    return { ok: true, data };
  } catch (e: any) {
    return { ok: false, error: e?.message || String(e) };
  }
}

// ==== Hooks ====
function useProductDetails(id?: string) {
  const [data, setData] = useState<ProductDetailsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!id) return;
      setLoading(true);
      setError(null);
      const res = await apiGetProductDetails(id);
      if (cancelled) return;
      if (!res.ok) {
        setError(res.error ?? "불러오기 실패");
      } else {
        setData(res.data ?? null);
      }
      setLoading(false);
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [id]);

  return { data, loading, error, reload: () => apiGetProductDetails(id!).then(r => {
      if (r.ok) setData(r.data ?? null); else setError(r.error ?? "불러오기 실패");
      return r;
    }) } as const;
}

// ==== Presentational Bits ====
function LabeledRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
      <div className="flex justify-between py-1 text-sm">
        <span className="text-gray-500">{label}</span>
        <span className="font-medium">{children}</span>
      </div>
  );
}

function Gallery({ urls, alt }: { urls: string[]; alt: string }) {
  if (!urls?.length) return null;
  return (
      <div className="grid grid-cols-4 gap-2">
        {urls.map((u, i) => (
            <img key={u + i} src={u} alt={`${alt} ${i + 1}`} className="w-full h-24 object-cover rounded" />
        ))}
      </div>
  );
}

// ==== Component ====
export function ProductDetails({ id, onBack }: { id?: string; onBack?: () => void }) {
  const { data, loading, error, reload } = useProductDetails(id);
  const priceText = useMemo(() =>
          (typeof data?.price === "number" && !Number.isNaN(data.price)) ? `${data!.price!.toLocaleString()} 원` : "—",
      [data?.price]);

  return (
      <div className="max-w-5xl mx-auto p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <button
                onClick={onBack}
                className="px-3 py-1 border rounded hover:shadow disabled:opacity-50"
                disabled={!onBack}
            >
              뒤로
            </button>
            <h1 className="text-2xl font-bold">{data?.name ?? (loading ? "로딩 중..." : error ? "상품을 찾을 수 없음" : "상품")}</h1>
          </div>
          <div className="text-xs text-gray-400">
            {data?.updatedAt ? new Date(data.updatedAt).toLocaleString() : null}
          </div>
        </div>

        {/* Top area */}
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2">
            {/* Cover */}
            {loading ? (
                <div className="w-full h-64 rounded-lg border animate-pulse" />
            ) : data?.coverImageUrl ? (
                <img src={data.coverImageUrl} alt={data.name} className="w-full h-64 object-cover rounded-lg" />
            ) : (
                <div className="w-full h-64 rounded-lg border flex items-center justify-center text-gray-500">이미지 없음</div>
            )}

            {/* Gallery */}
            {!!data?.imageUrls?.length && (
                <div className="mt-3">
                  <div className="text-sm mb-1 font-semibold">이미지</div>
                  <Gallery urls={data.imageUrls} alt={data?.name || "상품 이미지"} />
                </div>
            )}
          </div>

          <div className="col-span-1">
            <div className="border rounded-xl p-3 flex flex-col gap-2">
              <LabeledRow label="상태">{data?.status ?? "—"}</LabeledRow>
              <LabeledRow label="가격">{priceText}</LabeledRow>
              <LabeledRow label="수량">{data?.quantity ?? "—"}</LabeledRow>
              <div className="flex gap-2 pt-2">
                <button className="flex-1 px-3 py-2 border rounded hover:shadow" onClick={reload}>새로고침</button>
                <Link to="/products" className="flex-1">
                  <div className="w-full px-3 py-2 border rounded text-center hover:shadow">목록</div>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2">설명</h2>
          <div className="border rounded-xl p-3 min-h-24 whitespace-pre-wrap text-sm">
            {loading ? "불러오는 중..." : (data?.description || "설명이 없습니다.")}
          </div>
        </div>

        {/* Certificates (optional) */}
        {!!data?.certificateUrls?.length && (
            <div className="mt-6">
              <h2 className="text-lg font-semibold mb-2">증명서</h2>
              <div className="border rounded-xl p-3">
                <Gallery urls={data.certificateUrls} alt={(data?.name || "상품") + " 증명서"} />
              </div>
            </div>
        )}

        {/* Error banner */}
        {(!loading && error) && (
            <div className="mt-6 border border-red-300 bg-red-50 text-red-700 rounded-xl p-3 text-sm">
              상세 정보를 불러오지 못했습니다.
              <div className="mt-2 flex gap-2">
                <button className="px-3 py-1 border rounded" onClick={reload}>다시 시도</button>
                <Link to="/products" className="px-3 py-1 border rounded">목록으로</Link>
              </div>
            </div>
        )}
      </div>
  );
}

// ==== Page wrapper reading id from route ====
export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  return (
      <ProductDetails id={id} onBack={() => navigate(-1)} />
  );
}