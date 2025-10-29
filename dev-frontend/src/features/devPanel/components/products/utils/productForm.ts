// src/features/devPanel/components/products/utils/productForm.ts
export const toNumber = (v: string) => (v ? Number(v) : 0);

export const resetFileInput = (ref: React.RefObject<HTMLInputElement | null>) => {
  const el = ref.current;
  if (el) el.value = "";
};

export const canSubmitProduct = (
    name: string,
    quantity: string,
    price: string,
    imageFiles: File[]
) => !!name && toNumber(quantity) > 0 && toNumber(price) >= 0 && imageFiles.length > 0;
