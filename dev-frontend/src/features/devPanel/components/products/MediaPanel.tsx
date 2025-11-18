// src/features/devPanel/components/products/MediaPanel.tsx
type Props = {
  height: number;
  images: string[];
  index: number;
  onPrev: () => void;
  onNext: () => void;
  indicator: string;
  loading: boolean;
  alt: string;
  onImageClick?: (i: number) => void;
  canEdit?: boolean;
};

export default function MediaPanel({
  height,
  images,
  index,
  onPrev,
  onNext,
  indicator,
  loading,
  alt,
  onImageClick,
  canEdit,
}: Props) {
  const src = images[index] ?? "";

  const handleClick = () => {
    if (canEdit && onImageClick) onImageClick(index);
  };

  return (
      <div className="relative w-full rounded-xl overflow-hidden bg-black/2" style={{ height }}>
        {/* 좌/우 내비게이션 */}
        <button
            type="button"
            className="absolute left-2 top-1/2 -translate-y-1/2 px-2 py-1 rounded border bg-white/80"
            onClick={(e) => { e.stopPropagation(); onPrev(); }}
            aria-label="이전"
        >
          ‹
        </button>
        <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 rounded border bg-white/80"
            onClick={(e) => { e.stopPropagation(); onNext(); }}
            aria-label="다음"
        >
          ›
        </button>

        {/* 메인 이미지 (클릭 시 교체) */}
        <img
            src={src}
            alt={alt}
            className={[
              "h-full w-full object-contain select-none",
              canEdit && onImageClick ? "cursor-pointer" : "",
            ].join(" ")}
            onClick={handleClick}
            draggable={false}
        />

        <div className="absolute bottom-2 right-2 text-xs px-2 py-0.5 rounded bg-black/60 text-white">
          {indicator}
        </div>

        {loading && (
            <div className="absolute inset-0 grid place-items-center text-sm bg-white/40">
              로딩중...
            </div>
        )}
      </div>
  );
}
