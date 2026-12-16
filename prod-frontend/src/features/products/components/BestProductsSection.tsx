import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPromotionSummaryPage, type PromotionSummaryItem } from "../../promotions/api/getPromotionSummaryPage";
import { getNoAuthCommerceCatalogItemDetail } from "../api/productDetails";
import { emptyProductGridItems } from "../utils/productGridPlaceholders";
import { toPublicProductImageUrl } from "../utils/productImage";
import ProductCardPrice from "./ProductCardPrice";

type FeaturedProduct = {
  id: string;
  title: string;
  href: string;
  imageUrl?: string;
  imageLabel: string;
  tag?: string;
  price: number | null;
};

const FEATURED_COUNT = 4;

async function getFeaturedProducts(): Promise<FeaturedProduct[]> {
  const promotions: PromotionSummaryItem[] = [];
  let cursor: string | null = null;

  do {
    const page = await getPromotionSummaryPage({ cursor, size: 20, status: "ACTIVE" });
    promotions.push(...page.items.filter((promotion) =>
      promotion.type.replaceAll("_", "-").toUpperCase() === "CATEGORY-FEATURED" &&
      ["PRODUCT", "EMOJI", "MEME_EMOJI", "MEME-EMOJI"].includes(promotion.targetType.toUpperCase()),
    ));
    cursor = page.hasMore ? page.nextCursor : null;
  } while (promotions.length < FEATURED_COUNT && cursor);

  const details = await Promise.allSettled(promotions.map(async (promotion) => {
    const targetType = promotion.targetType.toUpperCase();
    const kind = targetType === "EMOJI" ? "emoji" : targetType === "MEME_EMOJI" || targetType === "MEME-EMOJI" ? "meme-emoji" : "product";
    const detail = await getNoAuthCommerceCatalogItemDetail(kind, promotion.targetId);
    if (detail.status !== "ON_SALE") return null;
    const tag = detail.primaryTag?.replace(/^#/, "").toUpperCase();
    return {
      id: promotion.id,
      title: detail.title,
      href: kind === "product" ? `/products/${detail.id}` : kind === "emoji" ? `/emojis/${detail.id}` : `/meme-emojis/${detail.id}`,
      imageUrl: toPublicProductImageUrl(detail.coverImageKey),
      imageLabel: detail.imageLabel,
      tag,
      price: detail.priceAvailable === false ? null : detail.price,
    };
  }));

  return details.flatMap((result) => result.status === "fulfilled" && result.value ? [result.value] : []).slice(0, FEATURED_COUNT);
}

type BestProductsSectionProps = {
  promotionsEnabled?: boolean;
};

export default function BestProductsSection({ promotionsEnabled = true }: BestProductsSectionProps) {
  const [products, setProducts] = useState<FeaturedProduct[]>([]);

  useEffect(() => {
    if (!promotionsEnabled) {
      setProducts([]);
      return;
    }

    let active = true;
    void getFeaturedProducts()
      .then((items) => { if (active) setProducts(items); })
      .catch(() => { if (active) setProducts([]); });
    return () => { active = false; };
  }, [promotionsEnabled]);

  return (
    <section className="best-products" aria-labelledby="best-products-title">
      <h2 id="best-products-title">카테고리 추천</h2>
      <div className="product-grid">
        {products.map((product) => (
          <article className="product-card" key={product.id}>
            <Link className="product-card-link" to={product.href}>
              <div className="product-image" aria-hidden="true">
                {product.imageUrl ? <img src={product.imageUrl} alt="" /> : <span>{product.imageLabel}</span>}
                {product.tag ? <span className="product-image-tag">#{product.tag}</span> : null}
              </div>
              <h3>{product.title}</h3>
            </Link>
            <ProductCardPrice price={product.price} />
          </article>
        ))}
        {emptyProductGridItems.slice(0, FEATURED_COUNT - products.length).map((product) => (
          <article className="product-card product-card-placeholder" key={product.id}>
            <div className="product-card-link product-card-link-placeholder" aria-label="상품 준비 중">
              <div className="product-image" aria-hidden="true"><span>{product.imageLabel}</span></div>
              <h3>{product.title}</h3>
            </div>
            <span className="product-coming-soon-tag">COMING SOON</span>
          </article>
        ))}
      </div>
    </section>
  );
}
