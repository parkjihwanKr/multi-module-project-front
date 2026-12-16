import type { ReactNode } from "react";
import SiteLayout from "../SiteLayout";

type Props = { breadcrumb: string; title: string; children: ReactNode; className?: string; headingId?: string };

/** 밈모지와 프로모션의 최종 승인 상세 화면이 공유하는 페이지 프레임이다. */
export default function ReviewDecisionPageFrame({ breadcrumb, title, children, className, headingId = "review-decision-title" }: Props) {
  return (
    <SiteLayout>
      <section className={`promotion-create-page product-review-decision-page ${className ?? ""}`.trim()} aria-labelledby={headingId}>
        <header className="promotion-create-header">
          <div><p>{breadcrumb}</p><div className="promotion-create-title-row"><h1 id={headingId}>{title}</h1></div></div>
        </header>
        {children}
      </section>
    </SiteLayout>
  );
}
