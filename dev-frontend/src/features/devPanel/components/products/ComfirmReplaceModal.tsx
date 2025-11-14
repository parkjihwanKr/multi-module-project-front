import CautionModalBase from "../common/CautionModalBase";

export default function ConfirmReplaceModal({ open, onCancel, onConfirm }: any) {
  return (
      <CautionModalBase
          open={open}
          title="이미지 교체 확인"
          onCancel={onCancel}
          onConfirm={onConfirm}
          confirmLabel="예"
          cancelLabel="아니오"
      >
        기존에 업로드한 이미지는 모두 삭제되고<br />
        새로 등록한 이미지로 대체됩니다.<br />
        정말 진행하시겠습니까?
      </CautionModalBase>
  );
}
