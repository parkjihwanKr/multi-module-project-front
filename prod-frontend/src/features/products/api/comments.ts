export type ProductComment = {
  id: string;
  nickname: string;
  content: string;
  createdAt?: string;
  replyCount: number;
};

export type ProductReply = Omit<ProductComment, "replyCount"> & {
  replyCount?: number;
};

export type CommentPage<T> = {
  items: T[];
  page: number;
  hasNext: boolean;
};

const PAGE_SIZE = 10;

const commentContents = [
  "실물 색감이 리뷰보다 조금 더 차분하게 느껴졌어요.",
  "패키징도 선물용으로 괜찮네요.",
  "실사용 후기 감사합니다.",
  "사진보다 실제 톤이 더 차분해 보여요.",
  "책상 위에 두기 딱 좋았습니다.",
  "배송 상태도 깔끔했습니다.",
  "다음 컬렉션도 기대됩니다.",
  "친구에게 추천해도 괜찮겠어요.",
  "가격대비 만족도가 좋네요.",
  "리뷰 보고 구매했는데 성공입니다.",
  "재입고되면 하나 더 살게요.",
  "사무실 분위기랑 잘 맞아요.",
  "마감이 생각보다 좋았습니다.",
  "상품 설명이 정확했어요.",
];

const replyContents = [
  "저도 같은 느낌이었어요.",
  "선물용으로 정말 괜찮습니다.",
  "색감 참고가 많이 됐어요.",
  "배송은 이틀 정도 걸렸습니다.",
  "패키지가 차분해서 마음에 들었어요.",
  "실물 후기가 도움 되네요.",
  "저도 재구매 생각 중입니다.",
  "오피스 책상에 잘 어울려요.",
  "후기 감사합니다.",
  "다음에는 다른 색도 보고 싶어요.",
  "구매 전에 참고하겠습니다.",
  "사진보다 실제가 낫다는 말 공감해요.",
  "가격도 괜찮은 편이네요.",
  "주변 반응도 좋았습니다.",
  "깔끔한 스타일이라 오래 쓸 것 같아요.",
  "상품 설명이 더 자세해지면 좋겠어요.",
  "저도 방금 주문했어요.",
  "사이즈감 참고됐습니다.",
  "포장 상태 궁금했는데 고마워요.",
];

const commentNicknames = [
  "서윤",
  "서연님",
  "하늘색감",
  "따뜻한후기",
  "officeMoodMaker",
  "memeCommerceLover",
  "dailyReviewCollector",
  "softBeigePaletteUser",
  "productExperienceWriter",
  "calmDeskSetupReviewer",
  "윤서",
  "지우기록",
  "모던취향",
  "담백한리뷰",
];

const replyNicknames = [
  "준호",
  "수아",
  "은우메모",
  "구매참고",
  "reviewHelper",
  "deskMoodUser",
  "warmTonePicker",
  "commerceReader",
  "packageObserver",
  "minimalTasteNote",
];

function paginate<T>(items: T[], page: number): CommentPage<T> {
  const start = page * PAGE_SIZE;
  const pageItems = items.slice(start, start + PAGE_SIZE);

  return {
    items: pageItems,
    page,
    hasNext: start + PAGE_SIZE < items.length,
  };
}

function createComments(reviewId: string): ProductComment[] {
  return commentContents.map((content, index) => ({
    id: `${reviewId}-comment-${index + 1}`,
    nickname: commentNicknames[index],
    content,
    createdAt: new Date(2026, 4, 20, 13, 46 - index * 11).toISOString(),
    replyCount: index < 5 ? 2 : 0,
  }));
}

function createReplies(commentId: string): ProductReply[] {
  const commentIndex = Number(commentId.split("-comment-")[1] ?? 0);
  const replyStart = (commentIndex - 1) * 2;
  const replies = commentIndex >= 1 && commentIndex <= 5 ? replyContents.slice(replyStart, replyStart + 2) : [];

  return replies.map((content, index) => ({
    id: `${commentId}-reply-${index + 1}`,
    nickname: replyNicknames[replyStart + index],
    content,
    createdAt: new Date(2026, 4, 20, 13, 24 - index * 9).toISOString(),
    replyCount: 0,
  }));
}

export async function getProductReviewComments(reviewId: string, page: number): Promise<CommentPage<ProductComment>> {
  return Promise.resolve(paginate(createComments(reviewId), page));
}

export async function getProductReviewReplies(commentId: string, page: number): Promise<CommentPage<ProductReply>> {
  return Promise.resolve(paginate(createReplies(commentId), page));
}
