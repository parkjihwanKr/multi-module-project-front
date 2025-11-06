// File: src/features/product/components/ProductDetails.tsx
import React, {useMemo} from "react";
import {Link, useNavigate, useParams} from "react-router-dom";
import {useProductDetails} from "./hooks/useProductDetails";
import {useImagePager} from "./hooks/useImagePager";

function LabeledRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
      <div className="flex justify-between py-1 text-sm">
        <span className="text-gray-500">{label}</span>
        <span className="font-medium">{children}</span>
      </div>
  );
}

export function ProductDetails({ id, onBack }: { id?: string; onBack?: () => void }) {
  const { data, loading, error, reload } = useProductDetails(id);
  const { allImages, index, prev, next, indicator } = useImagePager(
      data?.coverImageUrl,
      data?.imageUrls
  );
  // TODO : reactions API
  // const { favorite, like, toggleFavorite, toggleLike }
  //     = useProductReactions(data?.id);
  // TODO : comments API
  //const comments = useComments(data?.id);

  const priceText = useMemo(
      () => (typeof data?.price === "number" && !Number.isNaN(data.price))
          ? `${data!.price!.toLocaleString()} 원` : "—",
      [data?.price]
  );

  const PANEL_HEIGHT = 356;

  return (
      <div className="max-w-6xl mx-auto p-4">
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
            <div className="relative w-full border rounded-lg overflow-hidden bg-black/5" style={{ height: PANEL_HEIGHT }}>
              {loading ? (
                  <div className="w-full h-full animate-pulse" />
              ) : allImages.length > 0 ? (
                  <>
                    <img src={allImages[index]} alt={data?.name ?? "상품 이미지"} className="w-full h-full object-cover" />
                    <button aria-label="이전 이미지" onClick={prev}
                            className="absolute left-2 top-1/2 -translate-y-1/2 px-3 py-2 rounded border bg-white/70 hover:bg-white transition">
                      {"<"}
                    </button>
                    <button aria-label="다음 이미지" onClick={next}
                            className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-2 rounded border bg-white/70 hover:bg-white transition">
                      {">"}
                    </button>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs bg-black/50 text-white px-2 py-1 rounded">
                      {indicator}
                    </div>
                  </>
              ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500">이미지 없음</div>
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

              {/*<div className="flex gap-2 pt-2">*/}
              {/*  <button*/}
              {/*      className={`flex-1 px-3 py-2 border rounded hover:shadow transition ${favorite ? "bg-yellow-100" : ""}`}*/}
              {/*      onClick={toggleFavorite}*/}
              {/*      aria-pressed={favorite}*/}
              {/*  >*/}
              {/*    {favorite ? "★ 즐겨찾는 중" : "☆ 즐겨찾기"}*/}
              {/*  </button>*/}
              {/*  <button*/}
              {/*      className={`flex-1 px-3 py-2 border rounded hover:shadow transition ${like.on ? "bg-red-100" : ""}`}*/}
              {/*      onClick={toggleLike}*/}
              {/*      aria-pressed={like.on}*/}
              {/*  >*/}
              {/*    {like.on ? `♥ 좋아요 ${like.count}` : `♡ 좋아요 ${like.count}`}*/}
              {/*  </button>*/}
              {/*</div>*/}

              <div className="mt-auto flex gap-2">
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
            {loading ? "불러오는 중..." : data?.description || "설명이 없습니다."}
          </div>
        </div>

        {/* Comments */}
        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2">댓글</h2>
          <div className="border rounded-xl p-3">
            {/*<div className="flex gap-2">*/}
            {/*  <input*/}
            {/*      value={comments.text}*/}
            {/*      onChange={(e) => comments.setText(e.target.value)}*/}
            {/*      placeholder="댓글을 입력하세요"*/}
            {/*      className="flex-1 px-3 py-2 border rounded"*/}
            {/*  />*/}
            {/*  <button className="px-3 py-2 border rounded hover:shadow" onClick={comments.add}>등록</button>*/}
            {/*</div>*/}
            {/*<div className="mt-4 flex flex-col gap-2">*/}
            {/*  {comments.items.length === 0 ? (*/}
            {/*      <div className="text-sm text-gray-500">첫 댓글을 남겨보세요.</div>*/}
            {/*  ) : (*/}
            {/*      comments.items.map(c => (*/}
            {/*          <div key={c.id} className="p-2 border rounded">*/}
            {/*            <div className="text-xs text-gray-500 mb-1">{new Date(c.createdAt).toLocaleString()}</div>*/}
            {/*            <div className="text-sm whitespace-pre-wrap">{c.text}</div>*/}
            {/*          </div>*/}
            {/*      ))*/}
            {/*  )}*/}
            {/*</div>*/}
          </div>
        </div>

        {/* 에러 배너 */}
        {!loading && error && (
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

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  return <ProductDetails id={id} onBack={() => navigate(-1)} />;
}
