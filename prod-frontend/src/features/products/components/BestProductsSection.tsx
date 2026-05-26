import { products } from "../data/mockProducts";

export default function BestProductsSection() {
  return (
    <section className="best-products" aria-labelledby="best-products-title">
      <h2 id="best-products-title">베스트 상품</h2>
      <div className="product-grid">
        {products.map((product) => (
          <a className="product-card" href={`/products/${product.id}`} key={product.id}>
            <div className="product-image" aria-hidden="true">
              <span>{product.imageLabel}</span>
            </div>
            <h3>{product.title}</h3>
            <p>{product.tag}</p>
          </a>
        ))}
      </div>
    </section>
  );
}
