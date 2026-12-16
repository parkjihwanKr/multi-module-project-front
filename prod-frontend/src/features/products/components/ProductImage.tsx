import { useState } from "react";
import cartIcon from "../../../asset/icon/cart/cart.svg";
import Pagination from "../../../components/Pagination";
import type { ProductDetail } from "../api/productDetails";
import { toPublicProductImageUrl } from "../utils/productImage";

type ProductImageProps = {
  product: ProductDetail;
  isCartAdded: boolean;
  isCartStatusKnown: boolean;
  isCartToggling: boolean;
  onToggleCart: () => void;
};

export default function ProductImage({ product, isCartAdded, isCartStatusKnown, isCartToggling, onToggleCart }: ProductImageProps) {
  const galleryImages = Array.from(new Map([
    [product.coverImageKey, product.imageLabels[0] ?? product.imageLabel],
    ...product.imageKeys
      .filter((key) => key !== product.thumbnailProductImageKey)
      .map((key, index) => [key, product.imageLabels[index + 1] ?? product.imageLabel] as const),
  ]).entries()).map(([key, label]) => ({ key, label }));
  const [currentImagePage, setCurrentImagePage] = useState(1);
  const [failedImageUrls, setFailedImageUrls] = useState<string[]>([]);
  const currentImageIndex = currentImagePage - 1;
  const currentImage = galleryImages[currentImageIndex] ?? galleryImages[0];
  const currentImageLabel = currentImage?.label ?? product.imageLabel;
  const currentImageUrl = toPublicProductImageUrl(currentImage?.key);
  const canDisplayImage = Boolean(currentImageUrl && !failedImageUrls.includes(currentImageUrl));

  return (
    <div className="product-detail-image-gallery" aria-label="상품 이미지">
      <div className="product-detail-image">
        {canDisplayImage && currentImageUrl ? (
          <img
            className="product-detail-image-media"
            src={currentImageUrl}
            alt={`${product.title} 이미지 ${currentImagePage}`}
            onError={() => setFailedImageUrls((current) => (current.includes(currentImageUrl) ? current : [...current, currentImageUrl]))}
          />
        ) : (
          <span>{currentImageLabel}</span>
        )}
        <button
          className={isCartAdded ? "is-active" : ""}
          type="button"
          aria-label={!isCartStatusKnown ? "장바구니 상태 확인" : isCartAdded ? "장바구니에서 제거" : "장바구니 담기"}
          aria-pressed={isCartStatusKnown ? isCartAdded : undefined}
          disabled={isCartToggling}
          onClick={onToggleCart}
        >
          <img src={cartIcon} alt="" aria-hidden="true" />
        </button>
      </div>
      <div className="product-image-pagination">
        <Pagination
          ariaLabel="상품 이미지 이동"
          currentPage={currentImagePage}
          totalPages={galleryImages.length}
          onPageChange={setCurrentImagePage}
        />
      </div>
    </div>
  );
}
