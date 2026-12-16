import { useEffect, useState } from "react";

type FallbackImageProps = {
  alt: string;
  className?: string;
  fallbackSrc: string;
  src?: string | null;
};

/** 원본 이미지가 없거나 로드에 실패해도 브라우저의 깨진 이미지 UI를 노출하지 않는다. */
export default function FallbackImage({ alt, className, fallbackSrc, src }: FallbackImageProps) {
  const [isOriginalImageFailed, setIsOriginalImageFailed] = useState(false);
  const imageSrc = src && !isOriginalImageFailed ? src : fallbackSrc;

  useEffect(() => {
    setIsOriginalImageFailed(false);
  }, [src]);

  return (
    <img
      className={className}
      src={imageSrc}
      alt={alt}
      onError={() => {
        if (imageSrc !== fallbackSrc) {
          setIsOriginalImageFailed(true);
        }
      }}
    />
  );
}
