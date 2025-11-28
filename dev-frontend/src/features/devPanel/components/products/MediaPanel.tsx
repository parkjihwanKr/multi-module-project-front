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

  const editable = !!canEdit && !!onImageClick;

  return (
      <div
          className={[
            "relative w-full rounded-xl overflow-hidden bg-black/2",
            editable ? "group cursor-pointer" : "",
          ].join(" ")}
          style={{ height }}
          onClick={editable ? handleClick : undefined}
      >
        {/* 좌/우 내비게이션 */}
        <button
            type="button"
            className="absolute left-2 top-1/2 -translate-y-1/2 px-2 py-1 rounded border bg-white/80 z-20"
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            aria-label="이전"
        >
          ‹
        </button>
        <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 rounded border bg-white/80 z-20"
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            aria-label="다음"
        >
          ›
        </button>

        {/* 메인 이미지 */}
        <img
            src={src}
            alt={alt}
            className={[
              "h-full w-full object-contain select-none transition-opacity",
              editable ? "group-hover:opacity-40" : "",
            ].join(" ")}
            draggable={false}
        />

        {/* 호버 오버레이: 수정 안내 문구 */}
        {editable && (
            <div
                className={[
                  "pointer-events-none absolute inset-0 flex items-center justify-center",
                  "bg-black/60 text-white text-sm md:text-base text-center px-4",
                  "opacity-0 transition-opacity group-hover:opacity-100",
                ].join(" ")}
            >
              이미지를 클릭하시면 수정할 수 있습니다.
            </div>
        )}

        <div className="absolute bottom-2 right-2 text-xs px-2 py-0.5 rounded bg-black/60 text-white z-20">
          {indicator}
        </div>

        {loading && (
            <div className="absolute inset-0 grid place-items-center text-sm bg-white/40 z-30">
              로딩중...
            </div>
        )}
      </div>
  );
}
