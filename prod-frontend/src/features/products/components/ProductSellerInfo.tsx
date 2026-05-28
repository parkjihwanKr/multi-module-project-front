import type { ProductSeller } from "../api/productDetails";

type ProductSellerInfoProps = {
  seller: ProductSeller;
  variant?: "details" | "reviews";
};

export default function ProductSellerInfo({ seller, variant = "details" }: ProductSellerInfoProps) {
  return (
    <aside className={`product-seller-info product-seller-info-${variant}`} aria-label="판매자 정보">
      <strong>{seller.name}</strong>
      <dl>
        <div>
          <dt>평점</dt>
          <dd>{seller.rating.toFixed(1)}</dd>
        </div>
        <div>
          <dt>응답률</dt>
          <dd>{seller.responseRate}%</dd>
        </div>
        <div>
          <dt>출고지</dt>
          <dd>{seller.shippedFrom}</dd>
        </div>
      </dl>
    </aside>
  );
}
