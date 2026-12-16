import {
  memeEmojiDraftApprovalSteps,
  memeEmojiFinalApprovalSteps,
  memeEmojiRegistrationFlowSteps,
  type MemeEmojiRegistrationStatus,
} from "../constants/memeEmojiRegistrationStatus";

type StatusStepItem = { status: MemeEmojiRegistrationStatus; label: string; icon: string; value: number };

type MemeEmojiRegistrationStatusFlowProps = {
  selectedStatus: MemeEmojiRegistrationStatus | "";
  statusItems: Record<MemeEmojiRegistrationStatus, StatusStepItem>;
  onSelect: (status: MemeEmojiRegistrationStatus) => void;
};

export default function MemeEmojiRegistrationStatusFlow({ selectedStatus, statusItems, onSelect }: MemeEmojiRegistrationStatusFlowProps) {
  return (
    <section className="seller-orders-status-summary meme-registration-steps meme-registration-status-flow" aria-label="밈모지 등록 단계">
      <MemeEmojiStatusStep item={statusItems.REVIEW_PENDING} selected={selectedStatus === "REVIEW_PENDING"} onSelect={onSelect} />
      <MemeEmojiParallelApprovalSteps label="초안 승인" statuses={memeEmojiDraftApprovalSteps} statusItems={statusItems} selectedStatus={selectedStatus} onSelect={onSelect} failed={statusItems.DRAFT_REJECTED.value > 0} />
      {memeEmojiRegistrationFlowSteps.slice(1, 4).map((status) => <MemeEmojiStatusStep item={statusItems[status]} selected={selectedStatus === status} onSelect={onSelect} key={status} />)}
      <MemeEmojiParallelApprovalSteps label="최종안 승인" statuses={memeEmojiFinalApprovalSteps} statusItems={statusItems} selectedStatus={selectedStatus} onSelect={onSelect} failed={statusItems.FINAL_REJECTED.value > 0} />
      {memeEmojiRegistrationFlowSteps.slice(4).map((status) => <MemeEmojiStatusStep item={statusItems[status]} selected={selectedStatus === status} onSelect={onSelect} key={status} />)}
    </section>
  );
}

function MemeEmojiStatusStep({ item, selected, onSelect, failed = false }: {
  item: StatusStepItem;
  selected: boolean;
  onSelect: (status: MemeEmojiRegistrationStatus) => void;
  failed?: boolean;
}) {
  return <article className={[selected ? "is-current" : "", failed ? "is-failed" : ""].filter(Boolean).join(" ") || undefined}>
    <button type="button" className="meme-registration-status-button" aria-pressed={selected} onClick={() => onSelect(item.status)}>
      <span className={selected ? "is-active" : undefined}><img src={item.icon} alt="" aria-hidden="true" /></span>
      <strong>{item.label}</strong><b>{item.value}건</b>
    </button>
  </article>;
}


function MemeEmojiParallelApprovalSteps({ label, statuses, statusItems, selectedStatus, onSelect, failed }: {
  label: string;
  statuses: MemeEmojiRegistrationStatus[];
  statusItems: Record<MemeEmojiRegistrationStatus, StatusStepItem>;
  selectedStatus: MemeEmojiRegistrationStatus | "";
  onSelect: (status: MemeEmojiRegistrationStatus) => void;
  failed: boolean;
}) {
  return <section className={failed ? "meme-registration-parallel-approval is-failed" : "meme-registration-parallel-approval"} aria-label={label}>
    <div>{statuses.map((status) => <MemeEmojiStatusStep item={statusItems[status]} selected={selectedStatus === status} onSelect={onSelect} key={status} />)}</div>
  </section>;
}
