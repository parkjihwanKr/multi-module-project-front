// src/features/product/components/hooks/useImagePager.ts
import { useMemo, useState, useCallback } from "react";
import { toPublicUrl } from "../lib/toPublicUrl";

function normalizeUrlList(list?: (string | null | undefined)[]) {
  const urls = (list ?? [])
  .map(u => toPublicUrl(u ?? undefined))
  .filter((u): u is string => !!u);
  // 중복 제거
  return Array.from(new Set(urls));
}

export function useImagePager(
    coverImageKeyOrUrl?: string | null,
    imageListMaybeKeysOrUrls?: (string | null | undefined)[]
) {
  const allImages = useMemo(() => {
    const cover = toPublicUrl(coverImageKeyOrUrl ?? undefined);
    const others = normalizeUrlList(imageListMaybeKeysOrUrls);
    const merged = (cover ? [cover, ...others] : [...others]);
    // 커버가 others에 포함돼 있으면 한 번 더 중복 제거
    return Array.from(new Set(merged));
  }, [coverImageKeyOrUrl, imageListMaybeKeysOrUrls]);

  const [index, setIndex] = useState(0);
  const prev = useCallback(() => {
    setIndex(i => (allImages.length ? (i - 1 + allImages.length) % allImages.length : 0));
  }, [allImages.length]);

  const next = useCallback(() => {
    setIndex(i => (allImages.length ? (i + 1) % allImages.length : 0));
  }, [allImages.length]);

  const indicator = useMemo(() => {
    if (!allImages.length) return "0 / 0";
    return `${index + 1} / ${allImages.length}`;
  }, [index, allImages.length]);

  return { allImages, index, prev, next, indicator };
}
