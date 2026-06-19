import { Link } from "react-router-dom";
import RoleBadge from "./RoleBadge";
import type { MyInfo } from "../types";

type MyPageProfileHeaderProps = {
  myInfo: MyInfo;
  onWithdrawClick: () => void;
};

export default function MyPageProfileHeader({ myInfo, onWithdrawClick }: MyPageProfileHeaderProps) {
  return (
    <header className="my-page-profile">
      <div className="my-page-avatar" aria-hidden="true">
        {myInfo.nickname.slice(0, 1)}
      </div>
      <div className="my-page-profile-copy">
        <div className="my-page-profile-title">
          <h1 id="my-page-title">{myInfo.nickname}</h1>
          <RoleBadge role={myInfo.role ?? "USER"} />
        </div>
        <small>
          {myInfo.name} · {myInfo.phoneNumber} · {myInfo.email} · {myInfo.address}
        </small>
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
