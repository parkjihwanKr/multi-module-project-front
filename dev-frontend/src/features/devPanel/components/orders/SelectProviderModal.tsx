import React from "react";

export type Provider = "TOSS" | "KAKAOPAY" | "NAVER";

type Props = {
  open: boolean;
  onClose: () => void;
  onSelect: (provider: Provider) => void;
};

export default function SelectProviderModal({ open, onClose, onSelect }: Props) {
  if (!open) return null;

  const providers: Provider[] = ["TOSS", "KAKAOPAY", "NAVER"];

  const handleClick = (p: Provider) => {
    if (p === "TOSS") {
      onSelect(p);
    } else {
      alert("아직 준비중입니다.");
    }
    onClose();
  };

  return (
      <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
        <div className="bg-white p-5 rounded-xl shadow-xl w-[300px]">
          <h2 className="text-lg font-bold mb-3 text-center">결제수단 선택</h2>

          <div className="flex flex-col gap-2">
            {providers.map((p) => (
                <button
                    key={p}
                    className="border px-3 py-2 rounded hover:bg-gray-100"
                    onClick={() => handleClick(p)}
                >
                  {p}
                </button>
            ))}
          </div>

          <button
              className="mt-4 w-full text-center border rounded px-3 py-2"
              onClick={onClose}
          >
            닫기
          </button>
        </div>
      </div>
  );
}
