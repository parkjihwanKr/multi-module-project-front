import type { ReactNode } from "react";
import sellerUserIcon from "../asset/icon/products/seller-user.svg";
import closeIcon from "../asset/icon/common/close.svg";
import HeaderModal from "./header/HeaderModal";

type CommentStyleModalProps = {
  author: string;
  children?: ReactNode;
  footer?: ReactNode;
  labelledBy: string;
  metadata: string;
  onClose: () => void;
  title: string;
};

export default function CommentStyleModal({
  author,
  children,
  footer,
  labelledBy,
  metadata,
  onClose,
  title,
}: CommentStyleModalProps) {
  return (
    <HeaderModal labelledBy={labelledBy} onClose={onClose}>
      <section className="comment-style-modal">
        <header className="comment-style-modal-header">
          <h2 id={labelledBy}>{title}</h2>
          <button type="button" aria-label="모달 닫기" onClick={onClose}>
            <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
          </button>
        </header>
        <div className="comment-style-modal-body">
          <div className="comment-style-modal-author">
            <span className="comment-style-modal-avatar" aria-hidden="true">
              <img src={sellerUserIcon} alt="" />
            </span>
            <div>
              <strong>{author}</strong>
              <span>{metadata}</span>
            </div>
          </div>
          {children ? <div className="comment-style-modal-message">{children}</div> : null}
        </div>
        {footer ? <footer className="comment-style-modal-footer">{footer}</footer> : null}
      </section>
    </HeaderModal>
  );
}
