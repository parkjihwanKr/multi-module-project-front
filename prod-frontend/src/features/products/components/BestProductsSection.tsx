import { Link } from "react-router-dom";
import { products } from "../constants/mockProducts";
import { getProductTagLabel, getProductTagPathValue } from "../utils/productDisplay";

export default function BestProductsSection() {
  return (
    <section className="best-products" aria-labelledby="best-products-title">
      <h2 id="best-products-title">베스트 상품</h2>
      <div className="product-grid">
        {products.slice(0, 4).map((product) => (
          <article className="product-card" key={product.id}>
            <Link className="product-card-link" to={`/products/${product.id}`}>
              <div className="product-image" aria-hidden="true">
                <span>{product.imageLabel}</span>
              </div>
              <h3>{product.title}</h3>
            </Link>
            <Link className="product-tag-link" to={`/products/all?tag=${encodeURIComponent(getProductTagPathValue(product))}`}>
              {getProductTagLabel(product)}
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
