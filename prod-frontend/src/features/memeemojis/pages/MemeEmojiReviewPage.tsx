import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import MemeEmojiReviewForm, { type MemeEmojiReviewMode } from "../components/MemeEmojiReviewForm";
import { requestMemeEmojiJson } from "../api/memeEmojiReviewApiClient";
import { getMemeEmojiReviewItem, type MemeEmojiReviewItem } from "../data/memeEmojiReviewItems";
import { toPublicProductImageUrl } from "../../products/utils/productImage";

type Props = {
  mode: MemeEmojiReviewMode;
};

export default function MemeEmojiReviewPage({ mode }: Props) {
  const { reviewId } = useParams();
  const { authorize } = useAuth();
  const [item, setItem] = useState<MemeEmojiReviewItem>(() => getMemeEmojiReviewItem(reviewId));

  useEffect(() => {
    if (!reviewId) return;
    let active = true;

    void authorize((accessToken) => requestMemeEmojiJson<MemeEmojiDetail>(
      `/v1/meme-emojis/${encodeURIComponent(reviewId)}`,
      { accessToken },
    ))
      .then((detail) => {
        if (active) setItem(toReviewItem(detail));
      })
      .catch(() => {
        // 목록에서 전달된 실제 id는 유지하여 승인/반려 대상이 바뀌지 않게 한다.
        if (active) setItem(getMemeEmojiReviewItem(reviewId));
      });

    return () => {
      active = false;
    };
  }, [authorize, reviewId]);

  const reviewItem = item.id === reviewId ? item : getMemeEmojiReviewItem(reviewId);
  return <MemeEmojiReviewForm item={reviewItem} mode={mode} />;
}

type MemeEmojiDetail = {
  id: string;
  name: string;
  description?: string | null;
  details?: string | null;
  memeName?: string | null;
  emojiName?: string | null;
  ownerNickname?: string | null;
  emojiIllustrator?: string | null;
  price?: number | string | null;
  saleEndAt?: string | null;
  saleStartAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  status?: string | null;
  memeEmojiImageRefs?: MemeEmojiImageRef[] | null;
  images?: MemeEmojiImageRef[] | null;
};

type MemeEmojiImageRef = {
  id?: string | null;
  fileId?: string | null;
  fileKey?: string | null;
  primary?: boolean | null;
  status?: string | null;
};

function toReviewItem(detail: MemeEmojiDetail): MemeEmojiReviewItem {
  const price = Number(detail.price ?? 0);
  return {
    id: detail.id,
    baseEmoji: detail.emojiName || "-",
    createdAt: detail.createdAt || "-",
    updatedAt: detail.updatedAt,
    creatorName: detail.emojiIllustrator || "-",
    creatorPhone: "-",
    description: detail.description || "등록된 설명이 없습니다.",
    details: detail.details || "등록된 상세 요청이 없습니다.",
    draftImageKey: "초안 이미지 정보는 별도 이미지 조회에서 확인합니다.",
    finalImages: (detail.memeEmojiImageRefs ?? detail.images ?? [])
      .flatMap((image, index) => {
        const id = image.fileId ?? image.id;
        if (!id) return [];
        return [{
          id,
          label: image.primary ? `대표 최종안 ${index + 1}` : `최종안 ${index + 1}`,
          preview: toPublicProductImageUrl(image.fileKey) ?? image.fileKey ?? "이미지 경로 없음",
        }];
      }),
    price: Number.isFinite(price) ? price : 0,
    requesterName: detail.ownerNickname || "-",
    requesterPhone: "-",
    saleEndAt: detail.saleEndAt || undefined,
    saleStartAt: detail.saleStartAt || undefined,
    status: detail.status || "PENDING",
    title: detail.name,
  };
}
