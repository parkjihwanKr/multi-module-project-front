// src/features/devPanel/components/products/ProductSummaryCard.tsx
import React from "react";
import type { SummarizedProduct } from "../../api/products/types/resp";

type Props = {
  product: SummarizedProduct | { id: string; name: string; description: string; price: number; quantity: number; image?: string | null };
  isPlaceholder?: boolean;
  onClick?: (id: string) => void;
};

export default function ProductSummaryCard({ product, isPlaceholder, onClick }: Props) {
  const p = product as SummarizedProduct;

  return (
      <div
          className="border rounded-xl p-3 flex flex-col gap-2 hover:shadow transition cursor-default"
          onClick={() => {
            if (!isPlaceholder && onClick) onClick(p.id);
          }}
      >
        {/* 이미지 영역 */}
        {p.image ? (
            <img
                src={p.image}
                alt={p.name}
                className="w-full h-32 object-cover rounded-md"
            />
        ) : (
            <div className="w-full h-32 rounded-md border flex items-center justify-center text-xs text-gray-500">
              아직 상품 준비 중입니다.
            </div>
        )}

        {/* 텍스트 영역 */}
        <div className="flex-1">
          <div className="font-semibold truncate">{p.name}</div>
          <div className="text-xs text-gray-500 line-clamp-2">{p.description}</div>
        </div>

        {/* 가격/재고 */}
        <div className="text-sm">
          <div className="flex justify-between">
            <span>가격</span>
            <strong>{p.price?.toLocaleString?.() ?? p.price} 원</strong>
          </div>
          <div className="flex justify-between">
            <span>수량</span>
            <strong>{p.quantity}</strong>
          </div>
        </div>

        {/* 상세 버튼 (placeholder는 비활성화) */}
        <button className="mt-1 px-2 py-1 border rounded disabled:opacity-50" disabled={isPlaceholder}>
          {isPlaceholder ? "준비 중" : "상세보기"}
        </button>
      </div>
  );
}
