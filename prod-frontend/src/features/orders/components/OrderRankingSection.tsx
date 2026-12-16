import { Link } from "react-router-dom";
import { orderedProducts } from "../constants/mockOrderRankings";

export default function OrderRankingSection() {
  return (
    <section className="order-ranking" aria-labelledby="order-ranking-title">
      <h2 id="order-ranking-title">상품 주문 TOP 8</h2>
      <ol className="ranking-list">
        {orderedProducts.slice(0, 8).map((product, index) => (
          <li key={product.title}>
            <Link className="ranking-toggle" to={`/products/${product.id}`} aria-label={`${product.title} 상품 페이지로 이동`}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{product.title}</strong>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
