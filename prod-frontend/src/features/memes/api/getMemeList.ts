import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { MemeItem } from "../../memeemojis/types";

export type MemeListItem = {
  id: string;
  name: string;
  description?: string | null;
  highlight?: boolean;
  status?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type MemeManagementPage = {
  items: MemeListItem[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type MemeDetail = Required<Pick<MemeListItem, "name" | "description" | "highlight" | "status" | "createdAt">> & {
  allowDerivative: boolean | null;
  allowCommercialUse: boolean | null;
};

type PageResponse<T> = {
  items?: T[];
  content?: T[];
  results?: T[];
  nextCursor?: string | null;
  hasMore?: boolean;
};

export async function getMemeManagementPage(
  request: { cursor?: string | null; size?: number; status?: string; order?: "latest" | "oldest" } = {},
): Promise<MemeManagementPage> {
  const url = new URL("/v1/memes", API_GATEWAY);
  url.searchParams.set("size", String(request.size ?? 20));
  url.searchParams.set("order", request.order ?? "latest");
  if (request.status) url.searchParams.set("status", request.status);
  if (request.cursor) url.searchParams.set("cursor", request.cursor);

  const response = await fetch(url, {
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json" },
  });
  const page = await readStandardResponse<PageResponse<MemeListItem> | MemeListItem[]>(response, "Get meme list");
  const items = Array.isArray(page) ? page : page.items ?? page.content ?? page.results ?? [];
  return {
    items,
    nextCursor: Array.isArray(page) ? null : page.nextCursor ?? null,
    hasMore: !Array.isArray(page) && Boolean(page.hasMore),
  };
}

type MemeSnapshotItem = {
  id: string;
  name: string;
  allowDerivative: boolean | null;
  allowCommercialUse: boolean | null;
};

async function getSnapshotItems(): Promise<MemeSnapshotItem[]> {
  const origin = import.meta.env.VITE_PUBLIC_JSON_ORIGIN?.trim().replace(/\/+$/, "");
  const url = origin ? `${origin}/meme/meme.json` : import.meta.env.VITE_MEME_SNAPSHOT_URL?.trim();
  if (!url) throw new Error("Meme snapshot URL is not configured");
  const response = await fetch(url, { credentials: "omit", headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error("Meme snapshot is unavailable");
  const snapshot: unknown = await response.json();
  if (!snapshot || typeof snapshot !== "object") throw new Error("Invalid meme snapshot");
  const value = snapshot as { version?: unknown; generatedAt?: unknown; items?: unknown };
  const generatedAt = typeof value.generatedAt === "string" ? Date.parse(value.generatedAt) : NaN;
  if (value.version !== 1 || !Number.isFinite(generatedAt)
      || generatedAt > Date.now() + 300_000 || Date.now() - generatedAt > 8 * 24 * 60 * 60 * 1000
      || !Array.isArray(value.items)) throw new Error("Invalid or expired meme snapshot");
  if (!value.items.every((item: unknown) => {
    if (!item || typeof item !== "object") return false;
    const entry = item as Record<string, unknown>;
    return typeof entry.id === "string" && !!entry.id && typeof entry.name === "string" && !!entry.name
      && (typeof entry.allowDerivative === "boolean" || entry.allowDerivative === null)
      && (typeof entry.allowCommercialUse === "boolean" || entry.allowCommercialUse === null);
  })) throw new Error("Invalid meme snapshot items");
  return value.items as MemeSnapshotItem[];
}

export async function getMemeList(
  request: { allowDerivative?: boolean; allowCommercialUse?: boolean } = {},
): Promise<MemeItem[]> {
  try {
    const items = await getSnapshotItems();
    return items.filter((item) =>
      (request.allowDerivative === undefined || item.allowDerivative === request.allowDerivative)
      && (request.allowCommercialUse === undefined || item.allowCommercialUse === request.allowCommercialUse),
    ).map(({ id, name }) => ({ id, label: name }));
  } catch {
    // A missing, invalid, or outdated snapshot falls back to the existing API.
  }

  const url = new URL("/v1/memes", API_GATEWAY);
  url.searchParams.set("status", "ACTIVE");
  url.searchParams.set("order", "latest");
  url.searchParams.set("size", "100");
  if (request.allowDerivative !== undefined) url.searchParams.set("allowDerivative", String(request.allowDerivative));
  if (request.allowCommercialUse !== undefined) url.searchParams.set("allowCommercialUse", String(request.allowCommercialUse));

  const items: MemeItem[] = [];
  const seenCursors = new Set<string>();
  while (true) {
    const response = await fetch(url, {
      credentials: REQUEST_CREDENTIALS.INCLUDE,
      headers: { Accept: "application/json" },
    });
    const page = await readStandardResponse<PageResponse<MemeListItem> | MemeListItem[]>(response, "Get meme list");
    const entries = Array.isArray(page) ? page : page.items ?? page.content ?? page.results ?? [];
    items.push(...entries.map(({ id, name }) => ({ id, label: name })));
    const cursor = Array.isArray(page) ? null : page.nextCursor;
    if (!cursor) return items;
    if (seenCursors.has(cursor)) throw new Error("Repeated meme list cursor");
    seenCursors.add(cursor);
    url.searchParams.set("cursor", cursor);
  }
}

export async function getMemeDetail(id: string): Promise<MemeDetail> {
  const response = await fetch(new URL(`/v1/memes/${encodeURIComponent(id)}`, API_GATEWAY), {
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json" },
  });
  return readStandardResponse<MemeDetail>(response, "Get meme");
}

export async function patchMeme(
  accessToken: string,
  id: string,
  request: { name: string; description: string },
) {
  const response = await fetch(new URL(`/v1/memes/${encodeURIComponent(id)}`, API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(request),
  });
  return readStandardResponse<{ name: string; description: string }>(response, "Patch meme");
}

export async function softDeleteMeme(accessToken: string, id: string): Promise<void> {
  const response = await fetch(new URL(`/v1/memes/${encodeURIComponent(id)}/soft-delete`, API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });
  if (response.status === 204) return;
  await readStandardResponse<unknown>(response, "Soft delete meme", { allowEmptyData: true });
}
