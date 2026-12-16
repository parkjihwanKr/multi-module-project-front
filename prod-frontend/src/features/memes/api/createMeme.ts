import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";

export type CreateMemeRequest = {
  name: string;
  description: string;
  allowDerivative: boolean;
  allowCommercialUse: boolean;
};

export type CreateMemeResponse = {
  name: string;
  description: string;
  createdAt: string | null;
  updatedAt: string | null;
};

export async function createMeme(
  request: CreateMemeRequest,
): Promise<CreateMemeResponse> {
  const response = await fetch(new URL("/v1/memes/", API_GATEWAY), {
    method: "POST",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  return readStandardResponse<CreateMemeResponse>(response, "Create meme");
}
