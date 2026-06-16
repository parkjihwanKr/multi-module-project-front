import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import type { ProductSummary } from "../constants/types";
import { getProductTagLabel, getProductTagPathValue } from "../utils/productDisplay";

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
        const badge = getBadge?.(product) ?? {
          label: getProductTagLabel(product),
          to: `/products/all?tag=${encodeURIComponent(getProductTagPathValue(product))}`,
        };

        return (
          <article className="product-card" key={product.id}>
            {renderAction ? <div className="product-card-action">{renderAction(product)}</div> : null}
            <Link className="product-card-link" to={`/products/${product.id}`}>
              <div className="product-image" aria-hidden="true">
                <span>{product.imageLabel}</span>
              </div>
              <h3>{product.title}</h3>
            </Link>
            {badge.to ? (
              <Link className="product-tag-link" to={badge.to}>
                {badge.label}
              </Link>
            ) : (
              <span className="product-tag-link">{badge.label}</span>
            )}
          </article>
        );
      })}
    </div>
  );
}
