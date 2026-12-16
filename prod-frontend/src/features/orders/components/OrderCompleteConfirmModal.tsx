import { useRef, useState } from "react";
import ApiModal from "../../../components/ApiModal";
import { confirmProductOrderReceipt } from "../api/confirmProductOrderReceipt";

type OrderCompleteConfirmModalProps = {
  itemName: string;
  onClose: () => void;
  onCompleted: () => void;
  orderId: string;
};

export default function OrderCompleteConfirmModal({
  itemName,
  onClose,
  onCompleted,
  orderId,
}: OrderCompleteConfirmModalProps) {
  const idempotencyKey = useRef<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const confirm = async () => {
    setSubmitting(true);
    setError("");
    try {
      idempotencyKey.current ??= crypto.randomUUID();
      await confirmProductOrderReceipt(orderId, idempotencyKey.current);
      onCompleted();
      onClose();
    } catch {
      setError("구매확정에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ApiModal
      actionLabel="구매확정"
      errorMessage={error}
      isSubmitting={submitting}
      onCancel={onClose}
      onConfirm={() => void confirm()}
      title="구매확정"
    >
      <p>&apos;{itemName}&apos; 구매를 확정하시겠습니까?</p>
      <p>구매확정 후 환불·반품이 필요한 경우 <a href="tel:02-0000-0000">고객센터 02-0000-0000</a>로 문의해 주세요.</p>
    </ApiModal>
  );
}
