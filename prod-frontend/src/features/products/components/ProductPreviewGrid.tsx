import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import type { ProductSummary } from "../constants/types";
import { getProductTagLabel, getProductTagPathValue } from "../utils/productDisplay";
import { isEmptyProductGridItem } from "../utils/productGridPlaceholders";

type ProductPreviewGridProps = {
  products: ProductSummary[];
  getBadge?: (product: ProductSummary) => {
    label: string;
    to?: string;
  };
  renderAction?: (product: ProductSummary) => ReactNode;
};

export default function ProductPreviewGrid({ products, getBadge, renderAction }: ProductPreviewGridProps) {
  return (
    <div className="product-grid products-page-grid">
      {products.map((product) => {
        const isPlaceholder = isEmptyProductGridItem(product);
        const badge = isPlaceholder ? { label: "#COMING SOON" } : getBadge?.(product) ?? {
          label: getProductTagLabel(product),
          to: `/products/all?tag=${encodeURIComponent(getProductTagPathValue(product))}`,
        };

        return (
          <article className="product-card" key={product.id}>
            {renderAction && !isPlaceholder ? <div className="product-card-action">{renderAction(product)}</div> : null}
            {isPlaceholder ? (
              <div className="product-card-link product-card-link-placeholder" aria-label="상품 준비 중">
                <div className="product-image" aria-hidden="true">
                  <span>{product.imageLabel}</span>
                </div>
                <h3>{product.title}</h3>
              </div>
            ) : (
              <Link className="product-card-link" to={`/products/${product.id}`}>
                <div className="product-image" aria-hidden="true">
                  {product.coverImageUrl ? (
                    <img src={product.coverImageUrl} alt="" />
                  ) : (
                    <span>{product.imageLabel}</span>
                  )}
                </div>
                <h3>{product.title}</h3>
              </Link>
            )}
            {badge.to ? (
              <Link className="product-tag-link" to={badge.to}>
                {badge.label}
              </Link>
            ) : (
              <span className={isPlaceholder ? "product-coming-soon-tag" : "product-tag-link"}>{badge.label}</span>
            )}
          </article>
        );
      })}
    </div>
  );
}
