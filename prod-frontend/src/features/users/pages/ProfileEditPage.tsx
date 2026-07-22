import { type FormEvent, useEffect, useState } from "react";
import CommerceActionButton from "../../../components/CommerceActionButton";
import { Link } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import HeaderModal from "../../../components/header/HeaderModal";
import { ACCESS_TOKEN_USER_ID_CLAIM } from "../../auth/api/jwtClaims";
import { useAuth } from "../../auth/hooks/useAuth";
import { checkNickname } from "../api/checkNickname";
import { getMyInfo } from "../api/getMyInfo";
import { patchMyInfo } from "../api/patchMyInfo";
import type { MyInfo, PatchMyInfoRequest, UserGender } from "../types";

type EditableUserGender = Exclude<UserGender, "OTHER">;
type ProfileForm = Omit<PatchMyInfoRequest, "gender"> &
  Pick<MyInfo, "name" | "email"> & { gender: EditableUserGender | "" };
type ProfileField = keyof PatchMyInfoRequest;
type NicknameCheckState = "idle" | "checking" | "available" | "error";

const PROFILE_CLAIM_KEYS: Record<ProfileField, readonly string[]> = {
  gender: ["gender"],
  nickname: ["nickname"],
  phoneNumber: ["phone_number"],
  address: ["address"],
};

const EMPTY_FORM: ProfileForm = {
  name: "",
  gender: "",
  nickname: "",
  phoneNumber: "",
  address: "",
  email: "",
};

const EDITABLE_GENDER_OPTIONS: ReadonlyArray<{ value: EditableUserGender; label: string }> = [
  { value: "MALE", label: "남성" },
  { value: "FEMALE", label: "여성" },
];

export default function ProfileEditPage() {
  const { authorize, claims, logout, refreshAccessToken, setUser } = useAuth();
  const [form, setForm] = useState<ProfileForm>(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [nicknameCheckState, setNicknameCheckState] = useState<NicknameCheckState>("idle");
  const [nicknameCheckMessage, setNicknameCheckMessage] = useState("");
  const [modalMessage, setModalMessage] = useState<string | null>(null);
  const [logoutAfterModal, setLogoutAfterModal] = useState(false);

  useEffect(() => {
    void authorize(getMyInfo)
      .then((myInfo) => {
        setForm({
          name: myInfo.name,
          gender: toEditableGender((profileClaimValue(claims, "gender") as UserGender) || myInfo.gender),
          nickname: myInfo.nickname,
          phoneNumber: myInfo.phoneNumber,
          address: myInfo.address,
          email: myInfo.email,
        });
      })
      .catch(() => setMessage("회원 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."))
      .finally(() => setIsLoading(false));
  }, [authorize, claims]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    if (!form.gender || [form.nickname, form.phoneNumber, form.address].some((value) => !value.trim())) {
      setMessage("모든 프로필 정보를 입력해 주세요.");
      return;
    }
    if ([form.phoneNumber, form.address].some((value) => value.includes("*"))) {
      setMessage("마스킹된 값은 저장할 수 없습니다. 해당 정보를 전체 값으로 다시 입력해 주세요.");
      return;
    }

    setIsSubmitting(true);
    try {
      const request: PatchMyInfoRequest = {
        gender: form.gender,
        nickname: form.nickname,
        phoneNumber: form.phoneNumber,
        address: form.address,
      };
      const changedClaimFields = changedProfileClaimFields(claims, request);
      const response = await authorize((accessToken) => patchMyInfo(accessToken, request));
      setUser(response);

      if (changedClaimFields.length > 0) {
        const refreshedClaims = await refreshAccessToken();
        const staleClaimFields = changedClaimFields.filter(
          (field) => normalizeClaimValue(profileClaimValue(refreshedClaims, field)) !== normalizeClaimValue(request[field]),
        );
        setMessage(
          staleClaimFields.length === 0
            ? "프로필 정보와 인증 토큰을 갱신했습니다."
            : `프로필은 저장됐지만 Cognito claim이 아직 동기화되지 않았습니다: ${staleClaimFields.join(", ")}`,
        );
      } else {
        setMessage("프로필 정보를 저장했습니다.");
      }
      setLogoutAfterModal(true);
      setModalMessage("프로필 정보를 저장했습니다. 다시 로그인해주세요.");
    } catch {
      setMessage("프로필 저장에 실패했습니다. 입력값을 확인한 뒤 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateField = (field: keyof ProfileForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (field === "nickname") {
      setNicknameCheckState("idle");
      setNicknameCheckMessage("");
    }
  };

  const closeModal = async () => {
    const shouldLogout = logoutAfterModal;
    setModalMessage(null);
    setLogoutAfterModal(false);
    if (shouldLogout) {
      await logout();
    }
  };

  const handleCheckNickname = async () => {
    const nickname = form.nickname.trim();
    if (!nickname) {
      setNicknameCheckState("error");
      setNicknameCheckMessage("닉네임을 입력한 뒤 중복 체크를 진행해 주세요.");
      return;
    }

    const userId = claimAsString(claims[ACCESS_TOKEN_USER_ID_CLAIM]) || claimAsString(claims.sub);
    if (!userId) {
      setNicknameCheckState("error");
      setNicknameCheckMessage("사용자 정보를 확인할 수 없습니다. 다시 로그인 후 시도해 주세요.");
      return;
    }

    setNicknameCheckState("checking");
    setNicknameCheckMessage("");
    try {
      const response = await authorize((accessToken) => checkNickname(accessToken, userId, nickname));
      setNicknameCheckState("available");
      setModalMessage(`${response.nickname}은 사용할 수 있는 닉네임입니다.`);
      setNicknameCheckMessage(`${response.nickname}은 사용할 수 있는 닉네임입니다.`);
    } catch {
      setNicknameCheckState("error");
      setNicknameCheckMessage("이미 사용 중이거나 확인할 수 없는 닉네임입니다.");
    }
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
        <form onSubmit={(event) => void handleSubmit(event)}>
          <label>이름<input value={form.name} name="name" readOnly disabled={isLoading} /></label>
          <label>성별<select className="commerce-select profile-edit-gender-select" value={form.gender} name="gender" onChange={(event) => updateField("gender", event.target.value)} disabled={isLoading}><option value="">선택</option>{EDITABLE_GENDER_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
          <label>이메일<input value={form.email} name="email" type="email" readOnly disabled={isLoading} /></label>
          <label>전화번호<input value={form.phoneNumber} name="phoneNumber" onChange={(event) => updateField("phoneNumber", event.target.value)} disabled={isLoading} /></label>
          <label className="profile-edit-nickname">닉네임<div className="profile-edit-nickname-row"><input value={form.nickname} name="nickname" onChange={(event) => updateField("nickname", event.target.value)} disabled={isLoading || nicknameCheckState === "checking"} /><CommerceActionButton className="profile-edit-nickname-check-button" disabled={isLoading || nicknameCheckState === "checking"} onClick={() => void handleCheckNickname()} variant="primary">{nicknameCheckState === "checking" ? "확인 중" : "중복 체크"}</CommerceActionButton></div>{nicknameCheckMessage ? <small className={`profile-edit-nickname-status is-${nicknameCheckState}`} role="status">{nicknameCheckMessage}</small> : null}</label>
          <label className="profile-edit-address">주소<input value={form.address} name="address" onChange={(event) => updateField("address", event.target.value)} disabled={isLoading} /></label>
          <button type="submit" disabled={isLoading || isSubmitting}>{isSubmitting ? "저장 중" : "프로필 저장"}</button>
          {message ? <p role="status">{message}</p> : null}
        </form>
        {modalMessage ? (
          <HeaderModal labelledBy="profile-edit-modal-title" onClose={() => void closeModal()}>
            <h2 id="profile-edit-modal-title">알림</h2>
            <p>{modalMessage}</p>
            <CommerceActionButton onClick={() => void closeModal()} variant="primary">확인</CommerceActionButton>
          </HeaderModal>
        ) : null}
      </section>
    </SiteLayout>
  );
}

function toEditableGender(value?: UserGender): EditableUserGender | "" {
  return value === "MALE" || value === "FEMALE" ? value : "";
}

function claimAsString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function profileClaimValue(claims: Record<string, unknown>, field: ProfileField): string {
  for (const claimKey of PROFILE_CLAIM_KEYS[field]) {
    const value = claimAsString(claims[claimKey]);
    if (value) return value;
  }
  return "";
}

function changedProfileClaimFields(
  claims: Record<string, unknown>,
  request: PatchMyInfoRequest,
): ProfileField[] {
  return (Object.keys(PROFILE_CLAIM_KEYS) as ProfileField[]).filter((field) => {
    const currentClaimValue = profileClaimValue(claims, field);
    return currentClaimValue && normalizeClaimValue(currentClaimValue) !== normalizeClaimValue(request[field]);
  });
}

function normalizeClaimValue(value: string): string {
  return value.trim().toLowerCase();
}
