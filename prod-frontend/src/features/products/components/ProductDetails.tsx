import type { ProductDetail } from "../api/productDetails";

type ProductDetailsProps = {
  product: ProductDetail;
};

export default function ProductDetails({ product }: ProductDetailsProps) {
  return (
    <section>
      <h2>상품 상세 정보</h2>
      <p>{product.detail}</p>
    </section>
  );
}
