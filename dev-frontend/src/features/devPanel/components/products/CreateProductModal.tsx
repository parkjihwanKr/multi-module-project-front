import React, {useMemo, useRef, useState} from "react";
import ModalBase from "../../common/ModalBase";
import {apiProduct} from "../../api/client";
import {usePresignUpload} from "../../hooks/usePresignUpload";
import ProductFormFields from "./ProductFormFields";
import ProductFilePickers from "./ProductFilePickers";
import {canSubmitProduct, resetFileInput, toNumber} from "./utils/productForm";
import type {ProductCreateInput} from "./types/product";

// 기존 Props 유지
type Props = { open: boolean; onClose: () => void; onSuccess?: () => void };

export default function CreateProductModal({ open, onClose, onSuccess }: Props) {
  // 신규: presign에 필요한 라우팅 식별자 + 키 노출용 이름
  const [productName, setProductName] = useState<string>("");

  // 기본 상품 정보
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [quantity, setQuantity] = useState<string>("");
  const [price, setPrice] = useState<string>("");

  // 파일 상태
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [certFiles, setCertFiles] = useState<File[]>([]);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const certInputRef = useRef<HTMLInputElement | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { presignAndUpload } = usePresignUpload();

  // 제출 가능 여부: 기존 조건 + productId/productName 필수
  const canSubmit = useMemo(
      () => canSubmitProduct(name, quantity, price, imageFiles)
          && productId.trim().length > 0
          && productName.trim().length > 0,
      [name, quantity, price, imageFiles, productId, productName]
  );

  const onChangeImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fs = Array.from(e.target.files ?? []).filter((f) => f && f.size > 0);
    setImageFiles(fs);
  };

  const onChangeCerts = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fs = Array.from(e.target.files ?? []).filter((f) => f && f.size > 0);
    setCertFiles(fs);
  };

  const resetAll = () => {
    setProductId("");
    setProductName("");
    setName("");
    setDesc("");
    setQuantity("");
    setPrice("");
    setImageFiles([]);
    setCertFiles([]);
    setError(null);
    resetFileInput(imageInputRef);
    resetFileInput(certInputRef);
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);

    try {
      // 1) presign → 업로드 → metas 생성 (이미지/증명서)
      const [{ metas: imageMetas }, { metas: certMetas }] = await Promise.all([
        presignAndUpload({ productName, files: imageFiles, kind: "product-image" }),
        presignAndUpload({ productName, files: certFiles,  kind: "product-cert"  }),
      ]);

      // 2) 생성 페이로드 구성
      const payload: ProductCreateInput = {
        name,
        description: desc,
        quantity: toNumber(quantity),
        price: toNumber(price),
        images: imageMetas,
        certificates: certMetas,
      };

      // 3) 상품 생성 API
      const resp = await apiProduct(payload);
      if (!resp.ok || !resp.data) {
        const msg = typeof resp.data === "string" ? resp.data : resp.statusText || "상품 생성 실패";
        throw new Error(msg);
      }

      onSuccess?.();
      resetAll();
      onClose();
    } catch (e: any) {
      setError(e?.message || String(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
      <ModalBase
          open={open}
          title="상품 등록"
          onClose={() => { resetAll(); onClose(); }}
          footer={
            <>
              <button
                  className="rounded-xl px-4 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  onClick={() => { resetAll(); onClose(); }}
                  disabled={submitting}
                  type="button"
              >
                취소
              </button>
              <button
                  className="rounded-xl bg-black px-4 py-2 text-sm text-white disabled:opacity-50"
                  onClick={handleSubmit}
                  disabled={!canSubmit || submitting}
                  type="button"
              >
                {submitting ? "등록 중..." : "상품 등록"}
              </button>
            </>
          }
      >
        <div className="grid gap-4">
          {/* 신규: productId / productName 입력 영역 */}
          <div className="grid grid-cols-1 gap-3 rounded-lg border p-3">
            <label className="text-sm font-medium">Product ID (라우팅용)</label>
            <input
                className="rounded-md border px-3 py-2 text-sm outline-none focus:ring"
                placeholder="예: p-12345 (기존 상품 ID)"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
            />
            <label className="mt-2 text-sm font-medium">Product Name (S3 Key용)</label>
            <input
                className="rounded-md border px-3 py-2 text-sm outline-none focus:ring"
                placeholder="예: cool-shoes"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
            />
            <p className="text-xs text-zinc-500">
              * S3 경로는 users/{"{닉}"}/product/{"{productName}"}/... 형태로 생성됩니다.
            </p>
          </div>

          <ProductFormFields
              name={name}
              desc={desc}
              quantity={quantity}
              price={price}
              onChangeName={setName}
              onChangeDesc={setDesc}
              onChangeQuantity={setQuantity}
              onChangePrice={setPrice}
          />

          <ProductFilePickers
              imageInputRef={imageInputRef}
              certInputRef={certInputRef}
              imageCount={imageFiles.length}
              certCount={certFiles.length}
              onChangeImages={onChangeImages}
              onChangeCerts={onChangeCerts}
          />

          {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
          )}
        </div>
      </ModalBase>
  );
}
