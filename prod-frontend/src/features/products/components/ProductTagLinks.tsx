import { Link } from "react-router-dom";

type ProductTagLinksProps = {
  tags: string[];
};

function normalizeTag(tag: string) {
  return tag.replace(/^#/, "").toLowerCase();
}

export default function ProductTagLinks({ tags }: ProductTagLinksProps) {
  return (
    <div className="product-tag-list" aria-label="상품 태그">
      {tags.map((tag) => (
        <Link className="product-tag-chip" key={tag} title={tag} to={`/products/all?tag=${encodeURIComponent(normalizeTag(tag))}`}>
          {tag}
        </Link>
      ))}
    </div>
  );
}
