import { type FormEvent, useEffect, useState } from "react";
import CommerceActionButton from "../../../components/CommerceActionButton";
import { Link, useNavigate } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import { showStandardResponseSuccess } from "../../../components/StandardResponseSuccessModal";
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
  const navigate = useNavigate();
  const { authorize, claims, logout, setUser } = useAuth();
  const [form, setForm] = useState<ProfileForm>(() => ({
    ...EMPTY_FORM,
    nickname: `아무개${crypto.randomUUID().slice(0, 8)}`,
  }));
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [nicknameCheckState, setNicknameCheckState] = useState<NicknameCheckState>("idle");
  const [nicknameCheckMessage, setNicknameCheckMessage] = useState("");
  const [checkedNickname, setCheckedNickname] = useState("");

  useEffect(() => {
    void authorize(getMyInfo)
      .then((myInfo) => {
        setUser(myInfo);
        setForm((current) => ({
          ...current,
          name: myInfo.name,
          gender: toEditableGender((profileClaimValue(claims, "gender") as UserGender) || myInfo.gender),
          phoneNumber: myInfo.phoneNumber,
          address: myInfo.address,
          email: myInfo.email,
        }));
      })
      .catch(() => setMessage("회원 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."))
      .finally(() => setIsLoading(false));
  }, [authorize, claims, setUser]);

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
    if (
      nicknameCheckState !== "available"
      || normalizeNickname(checkedNickname) !== normalizeNickname(form.nickname)
    ) {
      setMessage("프로필 저장 전 닉네임 중복 확인을 완료해 주세요.");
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
      const response = await authorize(() => patchMyInfo(request));
      setUser(response);
      showStandardResponseSuccess(
        "프로필 정보를 저장했습니다. 사용자 정보 수정으로 인해 자동으로 로그아웃됩니다.",
        async () => {
          await logout();
          navigate("/login", { replace: true });
        },
      );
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
      setCheckedNickname("");
    }
  };

  const handleCheckNickname = async () => {
    const nickname = form.nickname.trim();
    if (!nickname) {
      setNicknameCheckState("error");
      setNicknameCheckMessage("닉네임을 입력한 뒤 중복 체크를 진행해 주세요.");
      return;
    }

    setNicknameCheckState("checking");
    setNicknameCheckMessage("");
    try {
      const response = await authorize(() => checkNickname(nickname));
      setNicknameCheckState("available");
      setCheckedNickname(nickname);
      setNicknameCheckMessage(`${response.nickname}은 사용할 수 있는 닉네임입니다.`);
    } catch {
      setNicknameCheckState("error");
      setCheckedNickname("");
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

function normalizeNickname(value: string): string {
  return value.trim().toLowerCase();
}
