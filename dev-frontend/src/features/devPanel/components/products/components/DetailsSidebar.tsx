// src/features/product/components/products/components/DetailsSidebar.tsx
import React, { useMemo, useState } from "react";
import LabeledRow from "./LabeledRow";

type Props = {
  height: number;
  statusText: string | null | undefined;
  unitPrice: number | null | undefined;
  stock?: number | null;
  // TODO 쓸지말지 고민
  priceText?: string;

  extraActions?: React.ReactNode;
  onChangeQty?: (qty: number) => void;
};

export default function DetailsSidebar({
                                         height,
                                         statusText,
                                         unitPrice,
                                         stock,
                                         priceText,
                                         extraActions,
                                         onChangeQty,
                                       }: Props) {
  const [qty, setQty] = useState<number>(1);

  const maxQty = typeof stock === "number" && stock > 0 ? stock : Infinity;
  const canDec = qty > 1;
  const canInc = qty < maxQty;

  const fmt = (n: number) => n.toLocaleString();

  const total = useMemo(() => {
    if (typeof unitPrice !== "number" || Number.isNaN(unitPrice)) return null;
    return unitPrice * qty;
  }, [unitPrice, qty]);

  const handleInc = () => {
    setQty((q) => {
      const next = Math.min(q + 1, Number.isFinite(maxQty) ? maxQty : q + 1);
      onChangeQty?.(next);
      return next;
    });
  };

  const handleDec = () => {
    setQty((q) => {
      const next = Math.max(1, q - 1);
      onChangeQty?.(next);
      return next;
    });
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.currentTarget.value.replace(/\D/g, "");
    const val = raw === "" ? 1 : Math.max(1, parseInt(raw, 10));
    const bounded = Number.isFinite(maxQty) ? Math.min(val, maxQty as number) : val;
    setQty(bounded);
    onChangeQty?.(bounded);
  };

  return (
      <div className="border rounded-xl p-3 flex flex-col gap-2" style={{ height }}>
        <LabeledRow label="상태">{statusText}</LabeledRow>

        {/* 가격 */}
        <LabeledRow label="가격">
          {typeof unitPrice === "number" ? `${fmt(unitPrice)} 원` : priceText ?? "—"}
        </LabeledRow>

        {/* 수량 컨트롤 */}
        <div className="py-1 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-500">수량</span>
            <div className="flex items-center gap-2">
              <button
                  type="button"
                  onClick={handleDec}
                  disabled={!canDec}
                  className="px-2 py-1 border rounded disabled:opacity-40"
                  aria-label="수량 감소"
              >
                −
              </button>
              <input
                  inputMode="numeric"
                  pattern="\d*"
                  value={qty}
                  onChange={handleInput}
                  className="w-20 px-2 py-1 border rounded text-right"
                  aria-label="수량 입력"
              />
              <button
                  type="button"
                  onClick={handleInc}
                  disabled={!canInc}
                  className="px-2 py-1 border rounded disabled:opacity-40"
                  aria-label="수량 증가"
              >
                +
              </button>
            </div>
          </div>
          {Number.isFinite(maxQty) && (
              <div className="mt-1 text-xs text-gray-500 text-right">
                최대 {fmt(maxQty as number)}개
              </div>
          )}
        </div>

        {/* 합계 금액 */}
        <LabeledRow label="합계">
          {typeof total === "number" ? <strong>{fmt(total)} 원</strong> : "—"}
        </LabeledRow>

        {/* 버튼 영역 */}
        <div className="mt-auto flex items-center justify-end gap-2">
          {extraActions}
        </div>
      </div>
  );
}
