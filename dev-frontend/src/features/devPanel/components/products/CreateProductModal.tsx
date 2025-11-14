// src/features/devPanel/components/products/CreateProductModal.tsx
import React, {ChangeEvent, useMemo, useRef, useState} from "react";
import ModalBase from "../common/ModalBase.tsx";
import {apiCreateProduct} from "../../api/products/products.ts";
import {usePresignUpload} from "../../hooks/usePresignUpload";
import ProductFormFields from "./ProductFormFields";
import ProductFilePickers from "./ProductFilePickers";
import {canSubmitProduct, resetFileInput, toNumber} from "./utils/productForm";
import type {ProductCreateInput} from "../../api/products/types/req.ts";

type Props = { open: boolean; onClose: () => void; onSuccess?: () => void };

export default function CreateProductModal({ open, onClose, onSuccess }: Props) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [quantity, setQuantity] = useState<string>("");
  const [price, setPrice] = useState<string>("");

  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [certFiles, setCertFiles] = useState<File[]>([]);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const certInputRef = useRef<HTMLInputElement | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { presignAndUpload } = usePresignUpload();

  const canSubmit = useMemo(
      () => canSubmitProduct(name, quantity, price, imageFiles),
      [name, quantity, price, imageFiles]
  );

  const onChangeImages = (e: ChangeEvent<HTMLInputElement>) => {
    const fs = Array.from(e.target.files ?? []).filter((f) => f && f.size > 0);
    setImageFiles(fs);
  };

  const onChangeCerts = (e: ChangeEvent<HTMLInputElement>) => {
    const fs = Array.from(e.target.files ?? []).filter((f) => f && f.size > 0);
    setCertFiles(fs);
  };

  const resetAll = () => {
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
      const [imageMetas, certMetas] = await Promise.all([
        presignAndUpload(imageFiles, "product-image", { productName: name }),
        presignAndUpload(certFiles,  "product-cert",  { productName: name }),
      ]);

      const imageKeyList = (imageMetas ?? [])
      .map(m => m?.key)
      .filter((k): k is string => !!k);
      const certificateKeyList = (certMetas ?? [])
      .map(m => m?.key)
      .filter((k): k is string => !!k);

      const coverImageKey = imageKeyList[0];

      console.log(coverImageKey);
      console.log(imageKeyList);
      console.log(certificateKeyList);

      const payload: ProductCreateInput = {
        name,
        description: desc,
        quantity: toNumber(quantity),
        price: toNumber(price),
        images: imageMetas,
        certificates : certMetas,
        coverImageKey,
        imageKeyList: imageKeyList,
        certificateKeyList: certificateKeyList,
      };

      const resp = await apiCreateProduct(payload);
      if (!resp.ok || !resp.data) {
        const msg =
            typeof resp.data === "string" ? resp.data : resp.statusText || "상품 생성 실패";
        throw new Error(msg);
      }

      console.log(resp);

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
          onClose={() => {
            resetAll();
            onClose();
          }}
          footer={
            <>
              <button
                  className="rounded-xl px-4 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  onClick={() => {
                    resetAll();
                    onClose();
                  }}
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
