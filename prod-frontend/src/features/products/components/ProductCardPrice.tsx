type ProductCardPriceProps = {
  price?: number | null;
};

export default function ProductCardPrice({ price }: ProductCardPriceProps) {
  return (
    <span className="product-card-price">
      {price != null && Number.isFinite(price) && price >= 0 ? `${price.toLocaleString("ko-KR")}원` : "가격 정보 없음"}
    </span>
  );
}
