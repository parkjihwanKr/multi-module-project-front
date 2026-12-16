import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";

export type EntitlementType = "emoji" | "meme-emoji";

export type EntitlementSummary = {
  createdAt: string;
  description?: string | null;
  id: string;
  name: string;
  status?: string | null;
};

type SummaryPage = { content?: EntitlementSummary[]; items?: EntitlementSummary[]; results?: EntitlementSummary[] };

export async function getMyEntitlements(
  accessToken: string,
  type: EntitlementType,
): Promise<EntitlementSummary[]> {
  const path = type === "emoji" ? "/v1/emojis/summarized" : "/v1/meme-emojis/summarized";
  const url = new URL(path, API_GATEWAY);
  url.searchParams.set("mine", "true");
  url.searchParams.set("size", "100");
  url.searchParams.set("sort", "LATEST");

  const response = await fetch(url, {
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });
  const page = await readStandardResponse<SummaryPage | EntitlementSummary[]>(response, "Get my entitlements");
  return Array.isArray(page) ? page : page?.items ?? page?.content ?? page?.results ?? [];
}
