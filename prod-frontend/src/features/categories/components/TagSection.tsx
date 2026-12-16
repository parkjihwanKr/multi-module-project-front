import { Link } from "react-router-dom";
import { categories } from "../constants/mockCategories";

export default function TagSection() {
  return (
    <section className="tag-section" aria-labelledby="tag-section-title">
      <h2 id="tag-section-title">태그별 상품</h2>

      <div className="tag-list main-category-status-icons">
        {categories.map((category) => (
          <Link to={category.href ?? "/products/categories"} className="tag-item" key={category.name}>
            <span className="tag-image" aria-hidden="true">
              <img src={category.imageSrc} alt="" className="tag-icon" loading="lazy" />
            </span>
            <strong>{category.name}</strong>
          </Link>
        ))}
      </div>
    </section>
  );
}
