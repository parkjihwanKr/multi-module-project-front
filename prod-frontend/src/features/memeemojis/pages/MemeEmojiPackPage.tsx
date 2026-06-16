import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import cartCat from "../../../asset/logo/cart-cat.png";
import notificationCat from "../../../asset/logo/notification-cat.png";
import shoppingCat from "../../../asset/logo/shopping-cat.png";
import SiteLayout from "../../../components/SiteLayout";

const packImages = Array.from({ length: 10 }, (_, index) => [notificationCat, shoppingCat, cartCat][index % 3]);

export default function MemeEmojiPackPage() {
  const { packId } = useParams();
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  return (
    <SiteLayout>
      <section className="my-meme-page" aria-labelledby="meme-pack-title">
        <header className="my-meme-header">
          <span aria-hidden="true" />
          <h1 id="meme-pack-title">팩 전체 보기</h1>
          <Link className="my-meme-header-link" to="/custom-emojis/my" aria-label="목록">
            <span aria-hidden="true">≡</span>
          </Link>
        </header>
        <section className="my-meme-summary" aria-label="팩 정보">
          <div><span>팩 번호</span><strong>{packId ?? "전체"}<small>번</small></strong><p>이모지/밈모지 이미지를 한 번에 확인합니다.</p></div>
          <img src={shoppingCat} alt="" aria-hidden="true" />
        </section>
        <ul className="my-meme-grid">
          {packImages.map((image, index) => (
            <li key={`${image}-${index}`}>
              <button
                className="my-meme-more"
                type="button"
                aria-label="더보기"
                onClick={() => setOpenMenuId(openMenuId === index ? null : index)}
              >
                •••
              </button>
              {openMenuId === index ? (
                <div className="my-meme-dropdown is-card-menu">
                  <button type="button">수정</button>
                  <button type="button">삭제</button>
                  <Link to={`/custom-emojis/my/${packId ?? "all"}/refund?name=${encodeURIComponent(`이미지 ${index + 1}`)}`}>환불 하기</Link>
                </div>
              ) : null}
              <img src={image} alt="" />
              <strong>이미지 {index + 1}</strong>
              <time dateTime="2024-05-22">2024.05.22</time>
            </li>
          ))}
        </ul>
      </section>
    </SiteLayout>
  );
}
