import type { ReactNode } from "react";
import SiteLayout from "./SiteLayout";

export type DomainGuideItem = {
  title: string;
  description: string;
};

type DomainGuidePageProps = {
  eyebrow: string;
  title: string;
  description: string;
  items: readonly DomainGuideItem[];
  children?: ReactNode;
};

export default function DomainGuidePage({
  eyebrow,
  title,
  description,
  items,
  children,
}: DomainGuidePageProps) {
  return (
    <SiteLayout>
      <section className="domain-guide-page" aria-labelledby="domain-guide-page-title">
        <header>
          <p>{eyebrow}</p>
          <h1 id="domain-guide-page-title">{title}</h1>
          <span>{description}</span>
        </header>
        <ol>
          {items.map((item, index) => (
            <li key={item.title}>
              <span aria-hidden="true">{index + 1}</span>
              <div>
                <strong>{item.title}</strong>
                <p>{item.description}</p>
              </div>
            </li>
          ))}
        </ol>
        {children}
      </section>
    </SiteLayout>
  );
}
