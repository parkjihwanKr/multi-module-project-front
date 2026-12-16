import SiteLayout from "../../../components/SiteLayout";
import { sellerProductReviews } from "../constants/mockOrders";

export default function ProductSellerReviewsPage() {
  return (
    <SiteLayout>
      <section className="orders-page" aria-labelledby="seller-product-reviews-title">
        <header>
          <h1 id="seller-product-reviews-title">내가 등록한 상품의 간단한 리뷰</h1>
          <p>판매자가 등록한 상품에 달린 핵심 리뷰를 요약해서 확인합니다.</p>
        </header>

        <ul className="orders-list">
          {sellerProductReviews.map((review) => (
            <li key={review.id}>
              <div className="order-thumb" aria-hidden="true">
                {review.imageLabel}
              </div>
              <div>
                <strong>{review.productTitle}</strong>
                <span>
                  {review.reviewer} · 평점 {review.rating.toFixed(1)}
                </span>
                <p>{review.summary}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </SiteLayout>
  );
}
