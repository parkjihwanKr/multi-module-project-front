import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";

export type OrderHealthCheckResponse = {
  status: string;
  service: "order";
  env: string;
  ts: string;
};

export async function healthCheckOrder(): Promise<OrderHealthCheckResponse> {
  const response = await fetch(new URL("/v1/orders/health", API_GATEWAY), {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json" },
  });

  return readStandardResponse<OrderHealthCheckResponse>(response, "Order health check");
}
