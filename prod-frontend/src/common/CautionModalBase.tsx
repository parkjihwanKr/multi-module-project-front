import type { ReactNode } from "react";
import closeIcon from "../asset/icon/common/close.svg";
import HeaderModal from "../components/header/HeaderModal";

export type CautionItem = string | { title?: string; description: string };

type CautionModalBaseProps = {
  title: string;
  headingLabel?: string;
  items: CautionItem[];
  onClose: () => void;
  footer?: ReactNode;
};

/** guideline.svg가 여는 공통 주의사항 모달 */
export default function CautionModalBase({ title, headingLabel = "CAUTION", items, onClose, footer }: CautionModalBaseProps) {
  return (
    <HeaderModal className="caution-modal-shell" labelledBy="caution-modal-title" onClose={onClose}>
      <header className="caution-modal-header">
        <p>{headingLabel}</p>
        <h2 id="caution-modal-title">{title}</h2>
        <button type="button" aria-label={`${title} 닫기`} onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      <ol className="caution-modal-list">
        {items.map((item, index) => {
          const description = typeof item === "string" ? item : item.description;
          const itemTitle = typeof item === "string" ? undefined : item.title;
          return (
            <li key={`${index}-${description}`}>
              <span aria-hidden="true">{index + 1}</span>
              <div>
                {itemTitle ? <strong>{itemTitle}</strong> : null}
                <p>{description}</p>
              </div>
            </li>
          );
        })}
      </ol>
      {footer}
    </HeaderModal>
  );
}
