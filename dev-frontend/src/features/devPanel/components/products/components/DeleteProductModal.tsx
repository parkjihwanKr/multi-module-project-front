// src/features/product/components/products/components/DeleteProductModal.tsx
import CautionModalBase from "../../../common/CautionModalBase";

type DeleteProductModalProps = {
  open: boolean;
  productName: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function DeleteProductModal({
  open,
  productName,
  onConfirm,
  onCancel,
}: DeleteProductModalProps) {
  return (
      <CautionModalBase
          open={open}
          title="상품 삭제"
          onConfirm={onConfirm}
          onCancel={onCancel}
          confirmLabel="삭제"
          cancelLabel="취소"
      >
        <p className="text-sm">
          <span className="text-gray-700">정말로 </span>
          <span className="font-semibold">‘{productName || "이 상품"}’</span>
          <span className="text-gray-700">을 삭제하시겠습니까?</span>
        </p>
      </CautionModalBase>
  );
}
