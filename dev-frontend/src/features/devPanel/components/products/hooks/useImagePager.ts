import { useEffect, useMemo, useState } from "react";

export function useImagePager(coverUrl?: string | null, list?: string[]) {
  const allImages = useMemo(() => {
    const merged = [
      ...(coverUrl ? [coverUrl] : []),
      ...(list ?? []),
    ];
    return Array.from(new Set(merged)).filter(Boolean) as string[];
  }, [coverUrl, list]);

  const [index, setIndex] = useState(0);

  // 데이터 바뀌면 첫 이미지로
  useEffect(() => { setIndex(0); }, [allImages.join("|")]);

  const prev = () =>
      setIndex(i => (allImages.length ? (i - 1 + allImages.length) % allImages.length : 0));
  const next = () =>
      setIndex(i => (allImages.length ? (i + 1) % allImages.length : 0));
  const indicator = allImages.length ? `${index + 1} / ${allImages.length}` : "0 / 0";

  return { allImages, index, prev, next, indicator } as const;
}
