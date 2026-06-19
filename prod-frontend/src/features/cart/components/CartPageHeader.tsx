import cartCat from "../../../asset/logo/cart-cat.png";

export default function CartPageHeader() {
  return (
    <header className="cart-page-header">
      <div className="cart-page-heading">
        <span className="cart-page-breadcrumb">홈 <b>›</b> 장바구니</span>
        <div className="cart-page-title-line">
        <h1 id="cart-page-title">장바구니</h1>
        </div>
        <p>구매하려고 담아둔 상품을 한 번에 확인해보세요.</p>
      </div>
    </header>
  );
}