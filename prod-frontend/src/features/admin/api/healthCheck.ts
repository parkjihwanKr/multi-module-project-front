import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";

export type DomainHealthService =
  | "user"
  | "product"
  | "order"
  | "promotion"
  | "emoji"
  | "meme-emoji"
  | "commerce-catalog"
  | "cart";

export type DomainHealthCheckResponse = {
  status: string;
  service: DomainHealthService;
  env: string;
  ts: string;
};

const HEALTH_PATHS: Record<DomainHealthService, string> = {
  user: "/v1/users/health",
  product: "/v1/products/health",
  order: "/v1/orders/health",
  promotion: "/v1/promotion/health",
  emoji: "/v1/emojis/health",
  "meme-emoji": "/v1/meme-emojis/health",
  "commerce-catalog": "/v1/commerce-catalogs/health",
  cart: "/v1/carts/health",
};

export async function requestDomainHealthCheck(service: DomainHealthService): Promise<DomainHealthCheckResponse> {
  const response = await fetch(new URL(HEALTH_PATHS[service], API_GATEWAY), {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json" },
  });

  return readStandardResponse<DomainHealthCheckResponse>(response, `${service} health check`);
}
