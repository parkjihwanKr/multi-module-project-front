import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { showStandardResponseSuccess } from "../../../components/StandardResponseSuccessModal";

export async function softDeleteProduct(accessToken: string, productId: string) {
  const response = await fetch(new URL(`/v1/products/${encodeURIComponent(productId)}/soft-delete`, API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "상품 삭제에 실패했습니다."));
  }

  if (response.status === 200) {
    showStandardResponseSuccess();
  }
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const payload: unknown = await response.json();
    if (payload && typeof payload === "object") {
      const message = (payload as { message?: unknown }).message;
      if (typeof message === "string" && message.trim()) {
        return message;
      }
    }
  } catch {
    // JSON 오류 본문이 아닌 경우 기본 메시지를 사용한다.
  }

  return fallback;
}

export type ProductReviewDecision = "approve" | "reject";

export type EmojiImageReviewDecision = {
  approve: boolean;
  id: string;
  rejectReason?: string;
};

export type EmojiPackReviewResponse = {
  id: string;
  status: string;
  updatedAt: string;
};

export async function reviewProduct(accessToken: string, productId: string, decision: ProductReviewDecision) {
  const response = await fetch(new URL(`/v1/products/${encodeURIComponent(productId)}/${decision}`, API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });

  return readStandardResponse<{ id: string; status: string; message: string }>(response, "Product review request", { showSuccess: true });
}

export async function reviewEmojiPack(
  accessToken: string,
  emojiId: string,
  images: EmojiImageReviewDecision[],
) {
  const response = await fetch(new URL(`/v1/emojis/${encodeURIComponent(emojiId)}/approve`, API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ images }),
  });

  return readStandardResponse<EmojiPackReviewResponse>(response, "Emoji pack review request", { showSuccess: true });
}
