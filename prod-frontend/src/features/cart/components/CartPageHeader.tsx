type CartPageHeaderProps = {
  totalQuantity: number;
};

export default function CartPageHeader({ totalQuantity }: CartPageHeaderProps) {
  return (
    <header className="cart-page-header">
      <div>
        <h1 id="cart-page-title">장바구니</h1>
        <p>구매하려고 담아둔 상품을 한 번에 확인해보세요.</p>
      </div>
      <strong>{totalQuantity}개 상품</strong>
    </header>
  );
}
