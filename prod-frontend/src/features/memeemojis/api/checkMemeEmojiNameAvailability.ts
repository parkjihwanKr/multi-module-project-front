import {
  checkCommerceCatalogNameAvailability,
  type CommerceCatalogNameAvailabilityResponse,
} from "../../../common/api/checkCommerceCatalogNameAvailability";

export type MemeEmojiNameAvailabilityResponse = CommerceCatalogNameAvailabilityResponse;

/** Commerce Catalog의 이름 중복 확인 API를 밈모지 요청자 승인에서 사용한다. */
export async function checkMemeEmojiNameAvailability(
  accessToken: string,
  name: string,
): Promise<MemeEmojiNameAvailabilityResponse> {
  return checkCommerceCatalogNameAvailability(accessToken, name);
}
