import { Link } from "react-router-dom";
import RoleBadge from "./RoleBadge";
import type { MyInfo } from "../types";

type MyPageProfileHeaderProps = {
  myInfo: MyInfo;
  onWithdrawClick: () => void;
};

export default function MyPageProfileHeader({ myInfo, onWithdrawClick }: MyPageProfileHeaderProps) {
  const nickname = myInfo.nickname?.trim() || "사용자";

  return (
    <header className="my-page-profile">
      <div className="my-page-avatar" aria-hidden="true">
        {nickname.slice(0, 1)}
      </div>
      <div className="my-page-profile-copy">
        <div className="my-page-profile-title">
          <h1 id="my-page-title">{nickname}</h1>
          <RoleBadge role={myInfo.role ?? "USER"} />
        </div>
        <small>내 계정 정보는 프로필 수정 화면에서만 확인할 수 있습니다.</small>
      </div>
      <div className="my-page-profile-actions">
        <Link to="/mypage/profile/edit" className="my-page-outline-button">
          프로필 수정
        </Link>
        <button className="my-page-danger-button" type="button" onClick={onWithdrawClick}>
          회원 탈퇴
        </button>
      </div>
    </header>
  );
}
