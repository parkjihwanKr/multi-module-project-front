import ModalBase from "../common/ModalBase";

import tossIcon from "../../../../assets/payments/tosspayments48.png";
import naverIcon from "../../../../assets/payments/naverpay48.png";
import kakaoIcon from "../../../../assets/payments/kakaopay48.png";

export type Provider = "TOSS" | "KAKAOPAY" | "NAVER";

type Props = {
  open: boolean;
  onClose: () => void;
  onSelect: (provider: Provider) => void;
};

const providerIcons: Record<
    Provider,
    { label: string; src: string; alt: string }
> = {
  TOSS: {
    label: "Toss",
    src: tossIcon,
    alt: "Toss 결제",
  },
  NAVER: {
    label: "NaverPay",
    src: naverIcon,
    alt: "네이버페이",
  },
  KAKAOPAY: {
    label: "KakaoPay",
    src: kakaoIcon,
    alt: "카카오페이",
  },
};

export default function SelectProviderModal({ open, onClose, onSelect }: Props) {
  const providers: Provider[] = ["TOSS", "NAVER", "KAKAOPAY"];

  const handleClick = (p: Provider) => {
    if (p === "TOSS") {
      onSelect(p);
    } else {
      alert("아직 준비중입니다.");
    }
    onClose();
  };

  return (
      <ModalBase open={open} title="결제수단 선택" onClose={onClose}>
        <div className="flex items-center justify-between gap-4">
          {providers.map((p) => {
            const info = providerIcons[p];
            return (
                <button
                    key={p}
                    type="button"
                    onClick={() => handleClick(p)}
                    className="flex-1 flex flex-col items-center gap-1 rounded-xl border p-3 hover:bg-zinc-50
                         dark:hover:bg-zinc-800 transition"
                >
                  <img
                      src={info.src}
                      alt={info.alt}
                      className="h-10 w-auto object-contain"
                  />
                  <span className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                {info.label}
              </span>
                </button>
            );
          })}
        </div>
      </ModalBase>
  );
}
