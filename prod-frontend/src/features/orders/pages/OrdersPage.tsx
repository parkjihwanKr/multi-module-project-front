import SiteLayout from "../../../components/SiteLayout";
import { orderItems } from "../data/mockOrders";

export default function OrdersPage() {
  return (
    <SiteLayout>
      <section className="orders-page" aria-labelledby="orders-page-title">
        <header>
          <h1 id="orders-page-title">주문</h1>
          <p>주문한 상품 내역을 확인할 수 있습니다.</p>
        </header>

        {orderItems.length === 0 ? (
          <p className="orders-empty">주문 내역이 없습니다.</p>
        ) : (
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
        )}
      </section>
    </SiteLayout>
  );
}
