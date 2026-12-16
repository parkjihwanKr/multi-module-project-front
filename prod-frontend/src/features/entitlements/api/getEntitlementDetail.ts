import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { EntitlementType } from "./getMyEntitlements";

export type EntitlementImage = {
  id?: string | null;
  fileKey?: string | null;
  originalFilename?: string | null;
  primary?: boolean | null;
  status?: string | null;
};

export type EntitlementDetail = {
  id: string;
  name: string;
  description?: string | null;
  price?: number | string | null;
  ownerNickname?: string | null;
  tags?: string[] | null;
  status?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  saleStartAt?: string | null;
  saleEndAt?: string | null;
  emojiImageRefs?: EntitlementImage[] | null;
};

export async function getEntitlementDetail(
  accessToken: string,
  type: EntitlementType,
  id: string,
): Promise<EntitlementDetail> {
  const path = type === "emoji" ? `/v1/emojis/${encodeURIComponent(id)}` : `/v1/meme-emojis/${encodeURIComponent(id)}`;
  const response = await fetch(new URL(path, API_GATEWAY), {
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });
  return readStandardResponse<EntitlementDetail>(response, "Get entitlement detail");
}
