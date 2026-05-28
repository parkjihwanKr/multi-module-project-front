import kakaoPayIcon from "../../asset/icon/kakaopay48.png";
import naverPayIcon from "../../asset/icon/naverpay.svg";
import tossPayIcon from "../../asset/icon/tosspayment862.png";

export type PaymentProvider = "TOSS" | "NAVER" | "KAKAOPAY";

export const paymentProviders: { id: PaymentProvider; label: string; icon: string; disabled?: boolean }[] = [
  { id: "TOSS", label: "Toss Payments", icon: tossPayIcon },
  { id: "NAVER", label: "Naver Pay", icon: naverPayIcon, disabled: true },
  { id: "KAKAOPAY", label: "Kakao Pay", icon: kakaoPayIcon, disabled: true },
];
