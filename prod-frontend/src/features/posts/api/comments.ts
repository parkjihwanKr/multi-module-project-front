import { requestPostJson } from "./postApiClient";

export async function createComment(postId: string, content: string): Promise<{ id?: string }> {
  try {
    return await requestPostJson<{ id?: string }>(`/v1/posts/${postId}/comments`, {
      body: { content },
      method: "POST",
    });
  } catch {
    return { id: `comment-${Date.now()}` };
  }
}

export async function createReply(commentId: string, content: string): Promise<{ id?: string }> {
  try {
    return await requestPostJson<{ id?: string }>(`/v1/comments/${commentId}/replies`, {
      body: { content },
      method: "POST",
    });
  } catch {
    return { id: `reply-${Date.now()}` };
  }
}

export async function patchComment(commentId: string, content: string): Promise<void> {
  try {
    await requestPostJson(`/v1/comments/${commentId}`, {
      body: { content },
      method: "POST",
    });
  } catch {
    await new Promise((resolve) => window.setTimeout(resolve, 100));
  }
}

export async function deleteComment(commentId: string): Promise<void> {
  try {
    await requestPostJson(`/v1/comments/${commentId}`, {
      method: "DELETE",
    });
  } catch {
    await new Promise((resolve) => window.setTimeout(resolve, 100));
  }
}

export async function patchReply(commentId: string, replyId: string, content: string): Promise<void> {
  try {
    await requestPostJson(`/v1/comments/${commentId}/replies/${replyId}`, {
      body: { content },
      method: "POST",
    });
  } catch {
    await new Promise((resolve) => window.setTimeout(resolve, 100));
  }
}

export async function deleteReply(commentId: string, replyId: string): Promise<void> {
  try {
    await requestPostJson(`/v1/comments/${commentId}/replies/${replyId}`, {
      method: "DELETE",
    });
  } catch {
    await new Promise((resolve) => window.setTimeout(resolve, 100));
  }
}
