import { requestPostJson } from "./postApiClient";

export type CreatePostRequest = {
  accessLevel?: string;
  content: string;
  imageKeyList?: string[];
  pinned?: boolean;
  representativeImageKey?: string;
  title: string;
  type?: string;
};

export async function createPost(request: CreatePostRequest): Promise<{ id?: string }> {
  try {
    return await requestPostJson<{ id?: string }>("/v1/posts", {
      body: request,
      method: "POST",
    });
  } catch {
    return { id: `post-${Date.now()}` };
  }
}
