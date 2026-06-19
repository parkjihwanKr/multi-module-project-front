import kakaoPayIcon from "../../../asset/icon/payment/kakaopay48.png";
import naverPayIcon from "../../../asset/icon/payment/naverpay.svg";
import tossPayIcon from "../../../asset/icon/payment/tosspayment862.png";
import type { PaymentProvider } from "../types";

export const paymentProviders: { id: PaymentProvider; label: string; icon: string; disabled?: boolean }[] = [
  { id: "TOSS", label: "Toss Payments", icon: tossPayIcon },
  { id: "NAVER", label: "Naver Pay", icon: naverPayIcon, disabled: true },
  { id: "KAKAOPAY", label: "Kakao Pay", icon: kakaoPayIcon, disabled: true },
];
