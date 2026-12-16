import type { ReactNode } from "react";
import FormSection from "./FormSection";
import SiteLayout from "./SiteLayout";

type FinalImageSubmitLayoutProps = {
  breadcrumb: string;
  title: string;
  targetSelection: ReactNode;
  imageSelection: ReactNode;
  targetSummary: ReactNode;
  descriptionSummary: ReactNode;
  imageCount: number;
  imageCountLabel?: string;
  isLoading: boolean;
  isSubmitting: boolean;
  hasTarget: boolean;
  onSubmit: React.FormEventHandler<HTMLFormElement>;
};

/** 밈모지와 프로모션이 같은 최종 이미지 제출 화면 구성을 사용한다. */
export default function FinalImageSubmitLayout({
  breadcrumb, title, targetSelection, imageSelection, targetSummary, descriptionSummary,
  imageCount, imageCountLabel = "최종안 이미지", isLoading, isSubmitting, hasTarget, onSubmit,
}: FinalImageSubmitLayoutProps) {
  return <SiteLayout><section className="promotion-create-page" aria-labelledby="final-image-submit-title">
    <header className="promotion-create-header"><div><p>{breadcrumb}</p><div className="promotion-create-title-row"><h1 id="final-image-submit-title">{title}</h1></div></div></header>
    <form className="promotion-create-layout" onSubmit={onSubmit}>
      <div className="promotion-create-fields">
        <FormSection number={1} title="제출 대상 선택">{targetSelection}</FormSection>
        <FormSection number={2} title="최종안 이미지">{imageSelection}</FormSection>
      </div>
      <aside className="promotion-create-sidebar"><section className="promotion-create-preview"><h2>제출 요약</h2><dl><div><dt>제출 대상</dt><dd>{targetSummary}</dd></div><div><dt>설명</dt><dd>{descriptionSummary}</dd></div><div><dt>{imageCountLabel}</dt><dd>{imageCount}개</dd></div></dl><p className="promotion-create-notice">제출 후 요청자와 관리자의 최종 승인이 진행됩니다.</p></section><button className="promotion-create-submit" type="submit" disabled={isLoading || isSubmitting || !hasTarget}>{isSubmitting ? "제출 중" : "최종안 제출"}</button></aside>
    </form>
  </section></SiteLayout>;
}
