import { useState } from "react";
import cartIcon from "../../../asset/icon/cart/cart.svg";
import Pagination from "../../../components/Pagination";
import type { ProductDetail } from "../api/productDetails";
import { toPublicProductImageUrl } from "../utils/productImage";

type ProductImageProps = {
  product: ProductDetail;
  isCartAdded: boolean;
  isCartToggling: boolean;
  onToggleCart: () => void;
};

export default function ProductImage({ product, isCartAdded, isCartToggling, onToggleCart }: ProductImageProps) {
  const imageKeys = Array.from(new Set([
    product.coverImageKey,
    ...product.imageKeys,
  ].filter(Boolean))).slice(0, 10);
  const imageLabels = (product.imageLabels?.length ? product.imageLabels : [product.imageLabel]).slice(0, 10);
  const [currentImagePage, setCurrentImagePage] = useState(1);
  const [failedImageUrls, setFailedImageUrls] = useState<string[]>([]);
  const currentImageIndex = currentImagePage - 1;
  const currentImageLabel = imageLabels[currentImageIndex] ?? imageLabels[0];
  const currentImageUrl = toPublicProductImageUrl(imageKeys[currentImageIndex]);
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
          aria-label={isCartAdded ? "장바구니에서 제거" : "장바구니 담기"}
          aria-pressed={isCartAdded}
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
          totalPages={imageLabels.length}
          onPageChange={setCurrentImagePage}
        />
      </div>
    </div>
  );
}
