import React from "react";

type ModalBaseProps = {
  open: boolean;
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export default function ModalBase({ open, title, onClose, children, footer }: ModalBaseProps) {
  if (!open) return null;

  return (
      <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={onClose}
      >
        <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-zinc-900 dark:text-zinc-100"
        >
          <div className="mb-4 relative flex items-center justify-center">
            {title && (
                <h2 className="absolute left-1/2 -translate-x-1/2 text-lg font-semibold">
                  {title}
                </h2>
            )}
            <button
                onClick={onClose}
                className="ml-auto rounded-xl p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                aria-label="close"
                type="button"
            >
              ✕
            </button>
          </div>

          <div>{children}</div>

          {footer && <div className="mt-4 flex justify-end gap-2">{footer}</div>}
        </div>
      </div>
  );
}
