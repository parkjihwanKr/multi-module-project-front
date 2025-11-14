// src/features/product/components/products/components/MediaPanel.tsx
type Props = {
  height: number;
  images: string[];
  index: number;
  onPrev: () => void;
  onNext: () => void;
  indicator: string;
  loading?: boolean;
  alt?: string;
  onClick?: () => void;
};

export default function MediaPanel({
  height,
  images,
  index,
  onPrev,
  onNext,
  indicator,
  loading,
  alt = "상품 이미지",
  onClick,
}: Props) {
  return (
      <div
          className="relative w-full border rounded-lg overflow-hidden bg-black/5"
          style={{ height }}
          onClick={onClick}
      >
        {loading ? (
            <div className="w-full h-full animate-pulse" />
        ) : images.length > 0 ? (
            <>
              <img
                  src={images[index]}
                  alt={alt}
                  className="w-full h-full object-cover"
              />
              <button
                  aria-label="이전 이미지"
                  onClick={onPrev}
                  className="absolute left-2 top-1/2 -translate-y-1/2 px-3 py-2 rounded border bg-white/70 hover:bg-white transition"
              >
                {"<"}
              </button>
              <button
                  aria-label="다음 이미지"
                  onClick={onNext}
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-2 rounded border bg-white/70 hover:bg-white transition"
              >
                {">"}
              </button>
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs bg-black/50 text-white px-2 py-1 rounded">
                {indicator}
              </div>
            </>
        ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-500">
              이미지 없음
            </div>
        )}
      </div>
  );
}
