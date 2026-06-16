import { useState } from "react";
import cartIcon from "../../../asset/icon/cart/cart.svg";
import Pagination from "../../../components/Pagination";
import type { ProductDetail } from "../api/productDetails";

type ProductImageProps = {
  product: ProductDetail;
  isCartAdded: boolean;
  isCartToggling: boolean;
  onToggleCart: () => void;
};

export default function ProductImage({ product, isCartAdded, isCartToggling, onToggleCart }: ProductImageProps) {
  const imageLabels = (product.imageLabels?.length ? product.imageLabels : [product.imageLabel]).slice(0, 10);
  const [currentImagePage, setCurrentImagePage] = useState(1);
  const currentImageLabel = imageLabels[currentImagePage - 1] ?? imageLabels[0];

  return (
    <div className="product-detail-image-gallery" aria-label="상품 이미지">
      <div className="product-detail-image">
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
