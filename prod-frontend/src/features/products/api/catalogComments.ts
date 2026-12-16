import { requestPostJson } from "../../posts/api/postApiClient";

const modalResponseOptions = { showSuccess: false, suppressErrorModal: true };

export type CatalogComment = {
  id: string;
  authorKey: string | null;
  commerceCatalogId: string;
  parentCommentId: string | null;
  content: string;
  rating: number | null;
  replyCount: number;
  moderationStatus: "VISIBLE" | "HIDDEN" | "AUTHOR_DELETED";
  moderationReason: string | null;
  createdAt: string;
};

export type CatalogCommentPage = {
  items: CatalogComment[];
  nextCursor: string | null;
  hasMore: boolean;
};

export function getCatalogComments(catalogId: string, cursor?: string) {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  return requestPostJson<CatalogCommentPage>(
    `/v1/commerce-catalogs/${encodeURIComponent(catalogId)}/comments${query}`);
}

export function getCatalogReplies(commentId: string, cursor?: string) {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  return requestPostJson<CatalogCommentPage>(
    `/v1/catalog-comments/${encodeURIComponent(commentId)}/replies${query}`);
}

export function createCatalogComment(catalogId: string, content: string, rating: number) {
  return requestPostJson<CatalogComment>(
    `/v1/commerce-catalogs/${encodeURIComponent(catalogId)}/comments`,
    { ...modalResponseOptions, method: "POST", body: { content, rating } });
}

export function createCatalogReply(commentId: string, content: string) {
  return requestPostJson<CatalogComment>(
    `/v1/catalog-comments/${encodeURIComponent(commentId)}/replies`,
    { ...modalResponseOptions, method: "POST", body: { content } });
}

export function getMyCatalogCommentIdentity() {
  return requestPostJson<{ authorKey: string }>("/v1/catalog-comments/me");
}

export function patchCatalogComment(commentId: string, content: string, rating?: number) {
  return requestPostJson<CatalogComment>(
    `/v1/catalog-comments/${encodeURIComponent(commentId)}`,
    { ...modalResponseOptions, method: "PATCH", body: rating === undefined ? { content } : { content, rating } });
}

export function deleteCatalogComment(commentId: string) {
  return requestPostJson<string>(
    `/v1/catalog-comments/${encodeURIComponent(commentId)}`,
    { ...modalResponseOptions, method: "DELETE" });
}
