import { Link } from "react-router-dom";
import sellerBannerImage from "../../../asset/logo/cart-cat.png";

export default function MyPageSellerBanner() {
  return (
    <section className="my-page-seller-banner">
      <div>
        <strong>나만의 이모지와 굿즈로 수익을 만들어보세요!</strong>
        <p>등록한 상품과 판매 현황을 한곳에서 관리하세요.</p>
      </div>
      <img className="my-page-seller-banner-image" src={sellerBannerImage} alt="" aria-hidden="true" />
      <Link to="/products/my">내 상품 관리</Link>
      <Link to="/meme-emojis/new">커스텀 이모지 만들기</Link>
    </section>
  );
}
