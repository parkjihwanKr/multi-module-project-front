import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import { mockMyInfo } from "../constants/mockMyInfo";

export default function ProfileEditPage() {
  const [saved, setSaved] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(true);
  };

  return (
    <SiteLayout>
      <section className="profile-edit-page" aria-labelledby="profile-edit-title">
        <header>
          <div>
            <span>MY ACCOUNT</span>
            <h1 id="profile-edit-title">프로필 수정</h1>
            <p>마이페이지에 표시되는 회원 정보를 수정합니다.</p>
          </div>
          <Link to="/mypage">마이페이지로 돌아가기</Link>
        </header>
        <form onSubmit={handleSubmit}>
          <label>이름<input defaultValue={mockMyInfo.name} name="name" /></label>
          <label>닉네임<input defaultValue={mockMyInfo.nickname} name="nickname" /></label>
          <label>전화번호<input defaultValue={mockMyInfo.phoneNumber} name="phoneNumber" /></label>
          <label>이메일<input defaultValue={mockMyInfo.email} name="email" type="email" /></label>
          <label className="profile-edit-address">주소<input defaultValue={mockMyInfo.address} name="address" /></label>
          <button type="submit">프로필 저장</button>
          {saved ? <p role="status">임시 프로필 정보가 저장되었습니다.</p> : null}
        </form>
      </section>
    </SiteLayout>
  );
}
