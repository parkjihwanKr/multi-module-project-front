import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { MemeEmojiSummary, MemeEmojiSummaryPage } from "../types";

export type { MemeEmojiSummary, MemeEmojiSummaryPage } from "../types";

type MemeEmojiSummaryPageResponse = {
  items?: MemeEmojiSummary[] | null;
  nextCursor?: string | null;
  hasMore?: boolean;
};

export async function getMemeEmojiSummaryPage(
  request: { cursor?: string | null; size?: number; status?: string; reviewStage?: string; finalStage?: string; mine?: boolean } = {},
): Promise<MemeEmojiSummaryPage> {
  const url = new URL("/v1/meme-emojis/summarized", API_GATEWAY);
  url.searchParams.set("size", String(request.size ?? 20));
  url.searchParams.set("sort", "LATEST");
  if (request.cursor) url.searchParams.set("cursor", request.cursor);
  if (request.status) url.searchParams.set("status", request.status);
  if (request.reviewStage) url.searchParams.set("reviewStage", request.reviewStage);
  if (request.finalStage) url.searchParams.set("finalStage", request.finalStage);
  if (request.mine) url.searchParams.set("mine", "true");

  const response = await fetch(url, {
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json" },
  });
  const page = await readStandardResponse<MemeEmojiSummaryPageResponse>(response, "Get meme emoji summary page");
  return { items: page.items ?? [], nextCursor: page.nextCursor ?? null, hasMore: Boolean(page.hasMore) };
}
