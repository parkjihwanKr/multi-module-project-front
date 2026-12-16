import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";

export async function softDeleteMemeEmoji(accessToken: string, id: string): Promise<void> {
  const response = await fetch(new URL(`/v1/meme-emojis/${encodeURIComponent(id)}`, API_GATEWAY), {
    method: "DELETE",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) {
    await readStandardResponse<null>(response, "Delete meme emoji request", { allowEmptyData: true });
  }
}
