import type { PostReaction } from "../types";

export async function addPostReaction(postId: string, reaction: PostReaction): Promise<PostReaction> {
  await new Promise((resolve) => window.setTimeout(resolve, 120));

  return {
    ...reaction,
    count: reaction.count + 1,
  };
}
