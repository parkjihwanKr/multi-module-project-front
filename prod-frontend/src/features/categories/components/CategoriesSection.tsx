import { Link } from "react-router-dom";
import { categories } from "../constants/mockCategories";

export default function CategoriesSection() {
  return (
    <section className="categories" aria-labelledby="categories-title">
      <h2 id="categories-title">카테고리</h2>

      <div className="category-list">
        {categories.map((category) => (
          <Link to={category.href ?? "/products/categories"} className="category-item" key={category.name}>
            <span className="category-image" aria-hidden="true">
              <img src={category.imageSrc} alt="" className="category-icon" loading="lazy" />
            </span>
            <p>{category.name}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
