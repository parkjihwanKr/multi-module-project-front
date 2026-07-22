import { healthCheckProduct, type ProductHealthCheckResponse } from "../../products/api/healthCheckProduct";
import { healthCheckUser, type UserHealthCheckResponse } from "../../users/api/healthCheckUser";
import { healthCheckOrder, type OrderHealthCheckResponse } from "../../orders/api/healthCheckOrder";
import { healthCheckPromotion, type PromotionHealthCheckResponse } from "../../promotions/api/healthCheckPromotion";

export type DomainHealthCheckResponse = ProductHealthCheckResponse | UserHealthCheckResponse | OrderHealthCheckResponse | PromotionHealthCheckResponse;
export type DomainHealthService = DomainHealthCheckResponse["service"];

export async function requestDomainHealthCheck(service: DomainHealthService) {
  if (service === "product") return healthCheckProduct();
  if (service === "user") return healthCheckUser();
  if (service === "order") return healthCheckOrder();
  return healthCheckPromotion();
}
