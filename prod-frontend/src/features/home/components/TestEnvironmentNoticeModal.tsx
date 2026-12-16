import { useState } from "react";
import Checkbox from "../../../components/Checkbox";
import CautionModal from "../../../common/CautionModal";

type Props = { onClose: (hideForOneDay: boolean) => void };

const noticeItems = [
  "해당 페이지는 테스트용 환경입니다.",
  "특정할 수 있는 개인 정보는 모두 마스킹하여 응답하고 있습니다.",
  "최초 로그인 사용자는 프로필 수정 이후에 모든 기능을 테스트할 수 있습니다.",
  "사용 방법: 오른쪽 상단 [三] → [마이페이지] → [프로필 수정] → [프로필 저장]",
  "이후 문의는 m*******@gmail.com을 통해 문의해 주시길 바랍니다.",
];

export default function TestEnvironmentNoticeModal({ onClose }: Props) {
  const [hideForOneDay, setHideForOneDay] = useState(false);
  const close = () => onClose(hideForOneDay);

  return (
    <CautionModal headingLabel="NOTIFICATION" title="테스트 환경 이용 안내" items={noticeItems} onClose={close} footer={(
      <div className="test-environment-notice-actions">
        <div className="modal-action-row">
          <button type="button" onClick={close}>확인</button>
        </div>
        <footer className="test-environment-notice-footer">
          <label>
            <Checkbox checked={hideForOneDay} onChange={(event) => setHideForOneDay(event.target.checked)} />
            <span>하루 동안 해당 모달 닫기</span>
          </label>
        </footer>
      </div>
    )} />
  );
}
