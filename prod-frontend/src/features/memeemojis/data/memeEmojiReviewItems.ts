export type MemeEmojiStatus =
  | "초안 등록"
  | "초안 검토"
  | "초안 승인"
  | "최종안 제출"
  | "등록자 승인"
  | "결제 완료"
  | "최종안 승인";

export type MemeEmojiReviewItem = {
  id: string;
  baseEmoji: string;
  createdAt: string;
  updatedAt?: string | null;
  creatorName: string;
  creatorPhone: string;
  description: string;
  details: string;
  draftImageKey: string;
  finalImages: {
    id: string;
    label: string;
    preview: string;
  }[];
  price: number;
  requesterName: string;
  requesterPhone: string;
  saleEndAt?: string;
  saleStartAt?: string;
  title: string;
  status: string;
};

export const memeEmojiStatusSteps: MemeEmojiStatus[] = [
  "초안 등록",
  "초안 검토",
  "초안 승인",
  "최종안 제출",
  "최종안 승인",
  "결제 완료",
];

export const memeEmojiReviewItems: MemeEmojiReviewItem[] = [
  {
    id: "MEME-REQ-202606-001",
    baseEmoji: "놀람",
    createdAt: "2026.06.11",
    creatorName: "오하늘",
    creatorPhone: "010-3412-7650",
    description: "깜짝 세일 알림에 사용할 밝고 빠른 반응형 밈모지입니다.",
    details: "눈이 커지는 표정, 노란 말풍선, 짧은 모션감이 느껴지는 초안을 요청합니다.",
    draftImageKey: "private/meme-emoji/drafts/sale-alert-surprise.webp",
    finalImages: [
      { id: "final-sale-alert-01", label: "대표 최종안", preview: "SALE" },
      { id: "final-sale-alert-02", label: "채팅용 최종안", preview: "WOW" },
    ],
    price: 7200,
    requesterName: "오하늘",
    requesterPhone: "010-3412-7650",
    status: "초안 등록",
    title: "깜짝 세일 알림",
  },
  {
    id: "MEME-REQ-202606-002",
    baseEmoji: "반함",
    createdAt: "2026.06.10",
    creatorName: "백지안",
    creatorPhone: "010-9203-5114",
    description: "찜 성공 순간을 표현하는 하트 눈 밈모지입니다.",
    details: "상품 위시리스트 저장 시 작게 튀는 표정으로 쓸 수 있게 만들어 주세요.",
    draftImageKey: "private/meme-emoji/drafts/wishlist-heart.webp",
    finalImages: [
      { id: "final-wishlist-01", label: "대표 최종안", preview: "LOVE" },
      { id: "final-wishlist-02", label: "작은 배지형", preview: "PICK" },
    ],
    price: 8500,
    requesterName: "백지안",
    requesterPhone: "010-9203-5114",
    status: "초안 검토",
    title: "찜 성공 표정",
  },
  {
    id: "MEME-REQ-202606-003",
    baseEmoji: "박수",
    createdAt: "2026.06.09",
    creatorName: "서도현",
    creatorPhone: "010-1822-3094",
    description: "구매 완료 후 사용자가 성취감을 느끼는 하이파이브 밈모지입니다.",
    details: "양손이 화면 앞으로 나오는 느낌, 밝은 색감, 간단한 텍스트 없이 표정 중심.",
    draftImageKey: "private/meme-emoji/drafts/purchase-highfive.webp",
    finalImages: [
      { id: "final-highfive-01", label: "대표 최종안", preview: "HIGH" },
      { id: "final-highfive-02", label: "스티커형 최종안", preview: "FIVE" },
    ],
    price: 9800,
    requesterName: "서도현",
    requesterPhone: "010-1822-3094",
    status: "초안 승인",
    title: "구매 완료 하이파이브",
  },
  {
    id: "MEME-REQ-202606-004",
    baseEmoji: "졸림",
    createdAt: "2026.06.08",
    creatorName: "권유진",
    creatorPhone: "010-7741-8820",
    description: "배송을 기다리는 상황에서 쓰는 느긋한 밈모지입니다.",
    details: "졸린 눈과 작은 택배 상자가 같이 보이도록, 최종안 컨펌 전 상태를 검토합니다.",
    draftImageKey: "private/meme-emoji/drafts/waiting-delivery.webp",
    finalImages: [
      { id: "final-delivery-01", label: "대표 최종안", preview: "WAIT" },
      { id: "final-delivery-02", label: "알림용 최종안", preview: "BOX" },
    ],
    price: 11100,
    requesterName: "권유진",
    requesterPhone: "010-7741-8820",
    status: "등록자 승인",
    title: "배송 기다림",
  },
  {
    id: "MEME-REQ-202606-005",
    baseEmoji: "머니",
    createdAt: "2026.06.07",
    creatorName: "송민재",
    creatorPhone: "010-6630-1902",
    description: "쿠폰을 발견했을 때 쓰는 장난스러운 반응입니다.",
    details: "동전이 반짝이는 효과와 귀여운 욕심 표정이 같이 보이면 좋겠습니다.",
    draftImageKey: "private/meme-emoji/drafts/coupon-money.webp",
    finalImages: [
      { id: "final-coupon-01", label: "대표 최종안", preview: "COUP" },
      { id: "final-coupon-02", label: "알림용 최종안", preview: "GET" },
    ],
    price: 12400,
    requesterName: "송민재",
    requesterPhone: "010-6630-1902",
    status: "최종안 제출",
    title: "쿠폰 줍줍",
  },
  {
    id: "MEME-REG-202606-003",
    baseEmoji: "축하",
    createdAt: "2026.06.08",
    creatorName: "박하린",
    creatorPhone: "010-9055-2714",
    description: "결제 완료 화면에서 쓰는 리듬감 있는 축하 밈모지입니다.",
    details: "짧은 댄스 포즈와 결제 성공 느낌이 같이 보이도록 최종안을 검토합니다.",
    draftImageKey: "private/meme-emoji/drafts/payment-dance.webp",
    finalImages: [
      { id: "final-payment-01", label: "대표 최종안", preview: "PAY" },
      { id: "final-payment-02", label: "완료 배지형", preview: "OK" },
    ],
    price: 5900,
    requesterName: "박하린",
    requesterPhone: "010-9055-2714",
    status: "결제 완료",
    title: "결제 완료 댄스",
  },
  {
    id: "MEME-REG-202606-005",
    baseEmoji: "좋아요",
    createdAt: "2026.06.06",
    creatorName: "정아윤",
    creatorPhone: "010-1188-4290",
    description: "최종 컨펌에 어울리는 긍정 반응 밈모지입니다.",
    details: "대표 이미지와 작은 사이즈 모두 깨끗하게 보이는지 확인해 주세요.",
    draftImageKey: "private/meme-emoji/drafts/final-like.webp",
    finalImages: [
      { id: "final-like-01", label: "대표 최종안", preview: "LIKE" },
      { id: "final-like-02", label: "댓글용 최종안", preview: "YES" },
    ],
    price: 10700,
    requesterName: "정아윤",
    requesterPhone: "010-1188-4290",
    status: "최종안 승인",
    title: "최종안 좋아요",
  },
];

export function getMemeEmojiReviewItem(id?: string): MemeEmojiReviewItem {
  const found = memeEmojiReviewItems.find((item) => item.id === id);
  if (found) return found;

  return {
    id: id ?? "",
    baseEmoji: "정보 조회 필요",
    createdAt: "-",
    creatorName: "-",
    creatorPhone: "-",
    description: "선택한 밈모지의 상세 정보를 불러오는 중입니다.",
    details: "상세 정보는 밈모지 조회 API 응답으로 표시됩니다.",
    draftImageKey: "-",
    finalImages: [],
    price: 0,
    requesterName: "-",
    requesterPhone: "-",
    status: "초안 검토",
    title: "밈모지 검토",
  };
}
