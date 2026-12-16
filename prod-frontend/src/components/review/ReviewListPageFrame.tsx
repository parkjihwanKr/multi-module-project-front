import type { ReactNode } from "react";
import SiteLayout from "../SiteLayout";

type Props = { title: string; description: string; children: ReactNode; headerAccessory?: ReactNode };

export default function ReviewListPageFrame({ title, description, children, headerAccessory }: Props) {
  return (
    <SiteLayout>
      <section className="products-page product-review-page" aria-labelledby="review-page-title">
        <header className="product-review-header">
          <h1 id="review-page-title">{title}</h1>
          <p>{description}</p>
          {headerAccessory}
        </header>
        {children}
      </section>
    </SiteLayout>
  );
}
