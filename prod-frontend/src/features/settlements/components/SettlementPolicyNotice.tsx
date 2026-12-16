import { useEffect, useState } from "react";
import ApiModal from "../../../components/ApiModal";
import { useAuth } from "../../auth/hooks/useAuth";
import { settlementRequest, type SettlementPolicy } from "../api/settlementApi";

export function useSettlementPolicy() {
  const { authorize, authStatus } = useAuth();
  const [policy, setPolicy] = useState<SettlementPolicy | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (authStatus !== "authenticated") return;
    let active = true;
    void authorize((token) => settlementRequest<SettlementPolicy>(token, "settlements/policy"))
      .then((result) => {
        if (!active) return;
        setPolicy(result);
        setAccepted(result.accepted);
        setError("");
      })
      .catch(() => { if (active) setError("수수료 정책을 불러오지 못했습니다."); });
    return () => { active = false; };
  }, [authorize, authStatus]);

  async function save() {
    if (!policy || !accepted) {
      setError("현재 수수료 정책을 확인하고 동의해 주세요.");
      return false;
    }
    try {
      await authorize((token) => settlementRequest(token, "settlements/policy/accept", {
        policyVersion: policy.version, policyAccepted: true,
      }));
      setError("");
      return true;
    } catch {
      setError("수수료 정책 동의를 저장하지 못했습니다. 다시 시도해 주세요.");
      return false;
    }
  }
  return { policy, accepted, setAccepted, error, save };
}

export default function SettlementPolicyNotice({ agreement, required = true }: {
  agreement: ReturnType<typeof useSettlementPolicy>;
  required?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { policy, accepted, setAccepted, error } = agreement;
  return <section className="promotion-create-field">
    <button type="button" onClick={() => setOpen(true)}>판매 수수료 정책 보기</button>
    {required && <label>
      <input type="checkbox" required checked={accepted} disabled={!policy}
        onChange={(event) => setAccepted(event.target.checked)} />
      판매 수수료 정책 동의 *
    </label>}
    {error && <p role="alert">{error}</p>}
    {open && <ApiModal title="판매 수수료 정책" actionLabel="확인"
      onConfirm={() => setOpen(false)} onCancel={() => setOpen(false)} isSubmitting={false}>
      {policy ? <>
        <p>할인 후 상품 판매금액에 {policy.ratePercent}%의 판매 수수료가 적용됩니다. 정책 버전 {policy.version}</p>
        <p>프로모션 등록 비용은 신청 화면에 별도로 표시됩니다.</p>
        {policy.documentUrl && <p><a href={policy.documentUrl} target="_blank" rel="noreferrer">상세 정책 문서</a></p>}
      </> : <p>{error || "수수료 정책을 불러오는 중입니다."}</p>}
    </ApiModal>}
  </section>;
}
