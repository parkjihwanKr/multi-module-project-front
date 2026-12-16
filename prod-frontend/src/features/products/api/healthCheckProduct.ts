import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";

export type ProductHealthCheckResponse = {
  status: string;
  service: "product";
  env: string;
  ts: string;
};

export async function healthCheckProduct(): Promise<ProductHealthCheckResponse> {
  const response = await fetch(new URL("/v1/products/health", API_GATEWAY), {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json" },
  });

  return readStandardResponse<ProductHealthCheckResponse>(response, "Product health check");
}
