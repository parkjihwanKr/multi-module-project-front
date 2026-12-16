import { requestPromotionJson } from "./promotionApiClient";

export type ApprovePromotionFinalResponse = {
  id: string;
  status: string;
  previousStatus: string;
  rejectReason?: string | null;
};

/** ApprovePromotionFinalHandler: PATCH /v1/promotions/{id}/approve-final?flags=true|false */
export function approvePromotionFinal(
  promotionId: string,
  approved: boolean,
  rejectReasonDetail?: string,
): Promise<ApprovePromotionFinalResponse> {
  return requestPromotionJson<ApprovePromotionFinalResponse>(
    `/v1/promotions/${encodeURIComponent(promotionId)}/approve-final`,
    {
      body: approved ? undefined : {
        rejectReason: {
          code: "ADMIN_IMAGE_POLICY_VIOLATION",
          detail: rejectReasonDetail,
        },
      },
      method: "PATCH",
      searchParams: { flags: approved },
    },
  );
}
