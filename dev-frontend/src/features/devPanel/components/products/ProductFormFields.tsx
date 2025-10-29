// src/features/devPanel/components/products/ProductFormFields.tsx
import React from "react";

type Props = {
  name: string;
  desc: string;
  quantity: string;
  price: string;
  onChangeName: (v: string) => void;
  onChangeDesc: (v: string) => void;
  onChangeQuantity: (v: string) => void;
  onChangePrice: (v: string) => void;
};

export default function ProductFormFields({
                                            name,
                                            desc,
                                            quantity,
                                            price,
                                            onChangeName,
                                            onChangeDesc,
                                            onChangeQuantity,
                                            onChangePrice,
                                          }: Props) {
  return (
      <>
        <div>
          <label className="mb-1 block text-sm font-medium">상품명 *</label>
          <input
              className="w-full rounded-lg border px-3 py-2 outline-none focus:ring"
              value={name}
              onChange={(e) => onChangeName(e.target.value)}
              placeholder="예) 유기농 사과 세트"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">설명</label>
          <textarea
              className="h-28 w-full rounded-lg border px-3 py-2 outline-none focus:ring"
              value={desc}
              onChange={(e) => onChangeDesc(e.target.value)}
              placeholder="상품에 대한 설명을 입력하세요."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">수량 *</label>
            <input
                type="number"
                min={1}
                className="w-full rounded-lg border px-3 py-2 outline-none focus:ring"
                value={quantity}
                onChange={(e) => onChangeQuantity(e.target.value)}
                placeholder="예) 100"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">가격(KRW) *</label>
            <input
                type="number"
                min={0}
                className="w-full rounded-lg border px-3 py-2 outline-none focus:ring"
                value={price}
                onChange={(e) => onChangePrice(e.target.value)}
                placeholder="예) 12900"
            />
          </div>
        </div>
      </>
  );
}
