import SiteLayout from "../../../components/SiteLayout";
import { sellerOrderItems } from "../constants/mockOrders";

export default function SellerProductOrdersPage() {
  return (
    <SiteLayout>
      <section className="orders-page" aria-labelledby="seller-product-orders-title">
        <header>
          <h1 id="seller-product-orders-title">나의 상품을 주문 페이지</h1>
          <p>Seller 권한으로 등록한 내 상품을 어떤 사용자가 주문했는지 확인합니다.</p>
        </header>

        <ul className="orders-list">
          {sellerOrderItems.map((item) => (
            <li key={item.id}>
              <div className="order-thumb" aria-hidden="true">
                {item.imageLabel}
              </div>
              <div>
                <strong>{item.title}</strong>
                <span>
                  {item.buyerName} · {item.option}
                </span>
                <p>
                  {item.quantity}개 · {item.orderedAt} · {item.orderStatus}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </SiteLayout>
  );
}
