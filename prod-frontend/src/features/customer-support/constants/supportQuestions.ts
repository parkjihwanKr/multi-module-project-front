import { CONTENT_TEXT_GUIDELINES } from "../../../constants/contentTextPolicy";

export const supportQuestions = [
  {
    id: "content-input-policy",
    question: "상품명·프로모션명·밈모지 요청 사항에 어떤 특수문자를 쓸 수 있나요?",
    answer: CONTENT_TEXT_GUIDELINES.join(" ") + " 검색 품질과 입력 일관성을 위한 규칙입니다.",
  },
  {
    id: "profile",
    question: "처음 로그인했어요. 어떻게 시작하나요?",
    answer: "오른쪽 상단 메뉴에서 마이페이지 → 프로필 수정으로 이동해 프로필을 저장해 주세요. 최초 로그인 사용자는 프로필 수정 후 테스트 기능을 이용할 수 있습니다.",
  },
  {
    id: "order",
    question: "주문과 결제 내역은 어디서 확인하나요?",
    answer: "로그인 후 오른쪽 상단 메뉴의 주문에서 내역을 확인해 주세요. 이 고객센터에서는 개인 주문이나 결제 상태를 조회하지 않습니다.",
  },
  {
    id: "time-sale",
    question: "타임세일은 언제 이용할 수 있나요?",
    answer: "승인된 행사 날짜의 오후 4시 30분부터 5시 15분까지(Asia/Seoul) 진행됩니다. 실물 상품은 행사 배정 재고가 소진되면 조기에 종료될 수 있습니다. 상품과 프로모션 상세 안내를 확인해 주세요.",
  },
  {
    id: "cart",
    question: "장바구니에 상품을 담으면 재고가 확보되나요?",
    answer: "장바구니에 담는 것만으로 재고가 확보되지는 않습니다. 주문 과정에서 재고를 확인하며, 주문 시점에 따라 판매 가능 수량이 달라질 수 있습니다.",
  },
  {
    id: "payment",
    question: "결제 도중 오류가 발생했어요.",
    answer: "먼저 주문·결제 내역을 확인해 주세요. 결제 여부가 불분명하면 반복 결제하지 말고 문의해 주세요. 비밀번호, 카드번호, 결제 인증 정보는 전달하지 마세요.",
  },
  {
    id: "test",
    question: "현재 사이트는 테스트 환경인가요?",
    answer: "현재 페이지는 테스트용 환경입니다. 개인을 특정할 수 있는 정보는 마스킹하여 표시합니다.",
  },
] as const;
