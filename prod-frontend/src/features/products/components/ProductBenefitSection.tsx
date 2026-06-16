import benefitSafeIcon from "../../../asset/icon/products/benefit-safe.svg";
import benefitShippingIcon from "../../../asset/icon/products/benefit-shipping.svg";
import benefitTodayIcon from "../../../asset/icon/products/benefit-today.svg";

const benefits = [
  {
    id: "shipping-today",
    icon: benefitTodayIcon,
    title: "오늘 주문 시",
    description: "빠른 발송 예정",
  },
  {
    id: "free-shipping",
    icon: benefitShippingIcon,
    title: "배송 혜택",
    description: "30,000원 이상 무료배송",
  },
  {
    id: "safe-purchase",
    icon: benefitSafeIcon,
    title: "안심 구매",
    description: "7일 이내 교환 가능",
  },
];

export default function ProductBenefitSection() {
  return (
      <section
          className="product-benefit-strip"
          aria-labelledby="product-benefit-title"
      >
        <h2 id="product-benefit-title" className="sr-only">
          구매 혜택
        </h2>

        {benefits.map((benefit) => (
            <div key={benefit.id}>
          <span aria-hidden="true">
            <img src={benefit.icon} alt="" />
          </span>

              <p>
                {benefit.title}
                <strong>{benefit.description}</strong>
              </p>
            </div>
        ))}
      </section>
  );
}