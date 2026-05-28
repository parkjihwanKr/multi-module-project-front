import { useState } from "react";
import Pagination from "../../../components/Pagination";
import type { ProductDetail } from "../api/productDetails";

type ProductImageProps = {
  product: ProductDetail;
};

export default function ProductImage({ product }: ProductImageProps) {
  const imageLabels = (product.imageLabels?.length ? product.imageLabels : [product.imageLabel]).slice(0, 10);
  const [currentImagePage, setCurrentImagePage] = useState(1);
  const currentImageLabel = imageLabels[currentImagePage - 1] ?? imageLabels[0];

  return (
    <div className="product-detail-image-gallery" aria-label="상품 이미지">
      <div className="product-detail-image" aria-hidden="true">
        <span>{currentImageLabel}</span>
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
