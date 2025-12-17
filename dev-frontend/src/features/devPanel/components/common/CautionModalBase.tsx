// src/features/common/components/CautionModalBase.tsx
import React from "react";
import ModalBase from "./ModalBase.tsx";

type CautionModalBaseProps = {
  open: boolean;
  title?: string;
  children: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
};

export default function CautionModalBase({
  open,
  title,
  children,
  onConfirm,
  onCancel,
  confirmLabel = "확인",
  cancelLabel = "취소",
}: CautionModalBaseProps) {
  return (
      <ModalBase
          open={open}
          title={title}
          onClose={onCancel}
          footer={
            <>
              <button
                  type="button"
                  onClick={onCancel}
                  className="px-3 py-1.5 border rounded text-xs"
              >
                {cancelLabel}
              </button>
              <button
                  type="button"
                  onClick={onConfirm}
                  className="px-3 py-1.5 rounded text-xs font-semibold bg-red-600 text-white"
              >
                {confirmLabel}
              </button>
            </>
          }
      >
        <div className="flex gap-3 text-sm">
          <div className="mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
            !
          </div>
          <div>{children}</div>
        </div>
      </ModalBase>
  );
}
