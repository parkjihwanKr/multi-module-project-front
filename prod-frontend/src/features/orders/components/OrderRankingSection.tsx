import { orderedProducts } from "../constants/mockOrderRankings";

export default function OrderRankingSection() {
  return (
    <section className="order-ranking" aria-labelledby="order-ranking-title">
      <h2 id="order-ranking-title">상품 주문 TOP 10</h2>
      <ol className="ranking-list">
        {orderedProducts.map((product, index) => (
          <li key={product.title}>
            <a
              className="ranking-toggle"
              href={`/products/${product.id}`}
              aria-label={`${product.title} 상품 페이지로 이동`}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{product.title}</strong>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
