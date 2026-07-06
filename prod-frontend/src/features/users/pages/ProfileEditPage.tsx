import { type FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import { ACCESS_TOKEN_EMAIL_CLAIM } from "../../auth/api/jwtClaims";
import { useAuth } from "../../auth/hooks/useAuth";
import { getMyInfo } from "../api/getMyInfo";
import { patchMyInfo } from "../api/patchMyInfo";
import type { PatchMyInfoRequest, UserGender } from "../types";

type EditableUserGender = Exclude<UserGender, "OTHER">;
type ProfileForm = Omit<PatchMyInfoRequest, "gender"> & { gender: EditableUserGender | "" };
type ProfileField = keyof PatchMyInfoRequest;

const PROFILE_CLAIM_KEYS: Record<ProfileField, readonly string[]> = {
  name: ["name"],
  gender: ["gender"],
  nickname: ["nickname"],
  phoneNumber: ["phone_number"],
  address: ["address"],
  email: [ACCESS_TOKEN_EMAIL_CLAIM, "email"],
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
  const { authorize, claims, refreshAccessToken, setUser } = useAuth();
  const [form, setForm] = useState<ProfileForm>(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    void authorize(getMyInfo)
      .then((myInfo) => {
        setForm({
          name: myInfo.name,
          gender: toEditableGender((profileClaimValue(claims, "gender") as UserGender) || myInfo.gender),
          nickname: profileClaimValue(claims, "nickname") || myInfo.nickname,
          phoneNumber: profileClaimValue(claims, "phoneNumber") || myInfo.phoneNumber,
          address: profileClaimValue(claims, "address") || myInfo.address,
          email: myInfo.email,
        });
      })
      .catch(() => setMessage("회원 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."))
      .finally(() => setIsLoading(false));
  }, [authorize, claims]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    if (!form.gender || Object.values(form).some((value) => !value.trim())) {
      setMessage("모든 프로필 정보를 입력해 주세요.");
      return;
    }
    if ([form.name, form.phoneNumber, form.address, form.email].some((value) => value.includes("*"))) {
      setMessage("마스킹된 값은 저장할 수 없습니다. 해당 정보를 전체 값으로 다시 입력해 주세요.");
      return;
    }

    setIsSubmitting(true);
    try {
      const request: PatchMyInfoRequest = { ...form, gender: form.gender };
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
    } catch {
      setMessage("프로필 저장에 실패했습니다. 입력값을 확인한 뒤 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateField = (field: keyof ProfileForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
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
          <label>성별<select value={form.gender} name="gender" onChange={(event) => updateField("gender", event.target.value)} disabled={isLoading}><option value="">선택</option>{EDITABLE_GENDER_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
          <label>닉네임<input value={form.nickname} name="nickname" onChange={(event) => updateField("nickname", event.target.value)} disabled={isLoading} /></label>
          <label>전화번호<input value={form.phoneNumber} name="phoneNumber" onChange={(event) => updateField("phoneNumber", event.target.value)} disabled={isLoading} /></label>
          <label>이메일<input value={form.email} name="email" type="email" readOnly disabled={isLoading} /></label>
          <label className="profile-edit-address">주소<input value={form.address} name="address" onChange={(event) => updateField("address", event.target.value)} disabled={isLoading} /></label>
          <button type="submit" disabled={isLoading || isSubmitting}>{isSubmitting ? "저장 중" : "프로필 저장"}</button>
          {message ? <p role="status">{message}</p> : null}
        </form>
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
