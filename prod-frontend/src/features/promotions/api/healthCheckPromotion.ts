import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";

export type PromotionHealthCheckResponse = {
  status: string;
  service: "promotion";
  env: string;
  ts: string;
};

export async function healthCheckPromotion(): Promise<PromotionHealthCheckResponse> {
  const response = await fetch(new URL("/v1/promotion/health", API_GATEWAY), {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json" },
  });

  return readStandardResponse<PromotionHealthCheckResponse>(response, "Promotion health check");
}
