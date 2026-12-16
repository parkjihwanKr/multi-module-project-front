import { requestPromotionJson } from "./promotionApiClient";

export type ApprovePromotionDraftResponse = {
  id: string;
  status: string;
};

export async function approvePromotionDraft(
  promotionId: string,
  approved: boolean,
  cancelReason?: string,
): Promise<ApprovePromotionDraftResponse> {
  return requestPromotionJson<ApprovePromotionDraftResponse>(
    `/v1/promotions/${encodeURIComponent(promotionId)}/approve`,
    {
      body: approved ? undefined : { cancelReason },
      method: "PATCH",
      searchParams: { flags: approved },
    },
  );
}
