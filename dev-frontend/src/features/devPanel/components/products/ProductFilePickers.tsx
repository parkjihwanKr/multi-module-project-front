// src/features/devPanel/components/products/ProductFilePickers.tsx
import React from "react";

type Props = {
  imageInputRef: React.RefObject<HTMLInputElement | null>;
  certInputRef: React.RefObject<HTMLInputElement | null>;
  imageCount: number;
  certCount: number;
  onChangeImages: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeCerts: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function ProductFilePickers({
                                             imageInputRef,
                                             certInputRef,
                                             imageCount,
                                             certCount,
                                             onChangeImages,
                                             onChangeCerts,
                                           }: Props) {
  return (
      <>
        <div>
          <label className="mb-1 block text-sm font-medium">상품 이미지 *</label>
          <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={onChangeImages}
          />
          {imageCount > 0 && (
              <p className="mt-1 text-xs text-gray-500">{imageCount}개 선택됨</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">상품 증명서(선택)</label>
          <input ref={certInputRef} type="file" multiple onChange={onChangeCerts} />
          {certCount > 0 && (
              <p className="mt-1 text-xs text-gray-500">{certCount}개 선택됨</p>
          )}
        </div>
      </>
  );
}
