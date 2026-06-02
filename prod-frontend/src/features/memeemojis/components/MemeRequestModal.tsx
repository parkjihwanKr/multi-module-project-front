import closeIcon from "../../../asset/icon/common/close.svg";
import HeaderModal from "../../../components/header/HeaderModal";

type MemeRequestModalProps = {
  reason: string;
  status: string;
  title: string;
  onClose: () => void;
  onReasonChange: (value: string) => void;
  onSubmit: () => void;
  onTitleChange: (value: string) => void;
};

export default function MemeRequestModal({
  reason,
  status,
  title,
  onClose,
  onReasonChange,
  onSubmit,
  onTitleChange,
}: MemeRequestModalProps) {
  return (
    <HeaderModal labelledBy="meme-request-modal-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="meme-request-modal-title">밈 요청</h2>
        <button type="button" aria-label="밈 요청 모달 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>

      <div className="meme-request-modal-content">
        <label>
          <span>요청할 밈 이름</span>
          <input
            type="text"
            value={title}
            placeholder="예: 퇴근 5분 전"
            onChange={(event) => onTitleChange(event.target.value)}
          />
        </label>
        <label>
          <span>요청 사유</span>
          <textarea
            value={reason}
            placeholder="어떤 상황에 쓰고 싶은 밈인지 적어주세요."
            rows={5}
            onChange={(event) => onReasonChange(event.target.value)}
          />
        </label>
        <button className="meme-emoji-action-button" type="button" onClick={onSubmit}>
          밈 요청하기
        </button>
        {status ? (
          <p className="meme-emoji-request-status" role="status">
            {status}
          </p>
        ) : null}
      </div>
    </HeaderModal>
  );
}
