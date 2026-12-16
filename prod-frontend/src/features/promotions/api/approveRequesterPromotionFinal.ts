import { requestPromotionJson } from "./promotionApiClient";

export type ApproveRequesterPromotionFinalResponse = {
  id: string;
  status: string;
  previousStatus: string;
  rejectReason?: string | null;
};

export async function approveRequesterPromotionFinal(
  promotionId: string,
  approved: boolean,
  rejectReasonDetail?: string,
): Promise<ApproveRequesterPromotionFinalResponse> {
  return requestPromotionJson<ApproveRequesterPromotionFinalResponse>(
    `/v1/promotions/${encodeURIComponent(promotionId)}/approve-requester-final`,
    {
      body: approved ? undefined : {
        rejectReason: {
          code: "REQUESTER_IMAGE_NOT_APPROVED",
          detail: rejectReasonDetail,
        },
      },
      method: "PATCH",
      searchParams: { flags: approved },
    },
  );
}
