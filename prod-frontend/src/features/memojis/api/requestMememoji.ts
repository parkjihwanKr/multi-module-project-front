import type { MemojiRequestPayload } from "../types";

export async function requestMememoji(payload: MemojiRequestPayload) {
  await new Promise((resolve) => window.setTimeout(resolve, 180));

  return {
    id: `mememoji-request-${Date.now()}`,
    status: "requested" as const,
    ...payload,
  };
}
