import { API_GATEWAY } from "../../features/auth/api/authConfig";
import { HttpError } from "../../features/auth/api/HttpError";
import { readStandardResponse } from "../../features/auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../features/auth/constants/authConstants";

export type CommerceCatalogNameAvailabilityResponse = {
  message: string;
};

/** 상품·이모지·밈모지가 공통으로 사용하는 Commerce Catalog 이름 중복 확인 API. */
export async function checkCommerceCatalogNameAvailability(
  accessToken: string,
  name: string,
): Promise<CommerceCatalogNameAvailabilityResponse> {
  const url = new URL("/v1/commerce-catalogs/name/duplicate", API_GATEWAY);
  url.searchParams.set("name", name);

  const response = await fetch(url, {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    await readStandardResponse<never>(response, "Check commerce catalog name availability");
    throw new HttpError("이름 중복 확인에 실패했습니다.", response.status);
  }

  return { message: toMessage(await response.text()) };
}

function toMessage(text: string) {
  if (!text) return "해당 이름을 사용할 수 있습니다.";

  try {
    const parsed = JSON.parse(text) as unknown;
    if (typeof parsed === "string") return parsed;
    if (parsed && typeof parsed === "object" && "data" in parsed) {
      const data = (parsed as { data?: unknown }).data;
      if (typeof data === "string") return data;
    }
  } catch {
    return text;
  }

  return "해당 이름을 사용할 수 있습니다.";
}
