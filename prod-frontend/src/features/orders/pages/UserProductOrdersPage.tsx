import SiteLayout from "../../../components/SiteLayout";
import { orderItems } from "../constants/mockOrders";

export default function UserProductOrdersPage() {
  return (
    <SiteLayout>
      <section className="orders-page" aria-labelledby="user-product-orders-title">
        <header>
          <h1 id="user-product-orders-title">상품 주문 페이지</h1>
          <p>USER 권한으로 내가 주문한 상품과 옵션, 주문일을 확인합니다.</p>
        </header>

        <ul className="orders-list">
          {orderItems.map((item) => (
            <li key={item.id}>
              <div className="order-thumb" aria-hidden="true">
                {item.imageLabel}
              </div>
              <div>
                <strong>{item.title}</strong>
                <span>{item.option}</span>
                <p>
                  {item.quantity}개 · {item.orderedAt}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </SiteLayout>
  );
}
