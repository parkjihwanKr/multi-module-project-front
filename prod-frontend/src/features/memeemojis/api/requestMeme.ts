export type MemeRequestPayload = {
  title: string;
  reason: string;
};

export async function requestMeme(payload: MemeRequestPayload): Promise<{ requestId: string }> {
  await new Promise((resolve) => window.setTimeout(resolve, 180));

  return {
    requestId: `meme-request-${payload.title.trim().toLowerCase().replace(/\s+/g, "-")}`,
  };
}
