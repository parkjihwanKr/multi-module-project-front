import {
  checkCommerceCatalogNameAvailability,
  type CommerceCatalogNameAvailabilityResponse,
} from "../../../common/api/checkCommerceCatalogNameAvailability";

export type ProductNameAvailabilityResponse = CommerceCatalogNameAvailabilityResponse;

export async function checkProductNameAvailability(
  accessToken: string,
  productName: string,
): Promise<ProductNameAvailabilityResponse> {
  return checkCommerceCatalogNameAvailability(accessToken, productName);
}
