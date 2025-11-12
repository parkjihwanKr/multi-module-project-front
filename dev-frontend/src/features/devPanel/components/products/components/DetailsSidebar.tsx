// src/features/product/components/products/components/DetailsSidebar.tsx
import React from "react";
import LabeledRow from "./LabeledRow";

type Props = {
  height: number;
  statusText: string | null | undefined;
  priceText: string;
  quantity?: number | null;
  extraActions?: React.ReactNode; // 뒤로/주문 등 추가 버튼
};

export default function DetailsSidebar({
  height,
  statusText,
  priceText,
  quantity,
  extraActions,
}: Props) {
  return (
      <div className="border rounded-xl p-3 flex flex-col gap-2" style={{ height }}>
        <LabeledRow label="상태">{statusText}</LabeledRow>
        <LabeledRow label="가격">{priceText}</LabeledRow>
        <LabeledRow label="수량">{quantity ?? "—"}</LabeledRow>

        <div className="mt-auto flex gap-2">{extraActions}</div>
      </div>
  );
}
