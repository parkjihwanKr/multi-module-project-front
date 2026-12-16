import { useState } from "react";
import ApiModal from "../../../components/ApiModal";
import { softDeleteOrder } from "../api/softDeleteOrder";

type OrderDeleteConfirmModalProps = {
  itemName: string;
  onClose: () => void;
  onDeleted: () => void;
  orderId: string;
};

/** 주문 완료 확인과 동일한 HeaderModal/공통 버튼 규격을 사용한다. */
export default function OrderDeleteConfirmModal({
  itemName,
  onClose,
  onDeleted,
  orderId,
}: OrderDeleteConfirmModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const confirm = async () => {
    setSubmitting(true);
    setError("");
    try {
      await softDeleteOrder(orderId);
      onDeleted();
      onClose();
    } catch {
      setError("주문 삭제에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ApiModal
      actionLabel="삭제"
      errorMessage={error}
      isSubmitting={submitting}
      onCancel={onClose}
      onConfirm={() => void confirm()}
      title="주문 삭제"
    >
      <p>해당 &apos;{itemName}&apos; 주문을 삭제하시겠습니까?</p>
      <strong>삭제한 주문은 주문 목록에서 더 이상 확인할 수 없습니다.</strong>
    </ApiModal>
  );
}
