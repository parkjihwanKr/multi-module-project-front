type Props = {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function OverwriteOrderModal({
  open,
  onCancel,
  onConfirm,
}: Props) {
  if (!open) return null;

  return (
      <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      >
        <div className="bg-white dark:bg-gray-900 rounded-xl p-6 max-w-sm w-full shadow-xl">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-200 mb-3">
            기존 주문 안내
          </h3>

          <p className="text-sm whitespace-pre-line text-gray-700 dark:text-gray-350 mb-6">
            이미 결제를 진행 중인 주문이 존재합니다.
            새 주문으로 덮어쓰시겠습니까?
          </p>

          <div className="flex justify-end gap-3">
            <button
                onClick={onCancel}
                className="px-4 py-2 text-sm border dark:border-white/20 rounded-md hover:bg-gray-50 dark:hover:bg-white/10"
            >
              취소
            </button>
            <button
                onClick={onConfirm}
                className="px-4 py-2 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700"
            >
              새 주문으로 진행
            </button>
          </div>
        </div>
      </div>
  );
}
