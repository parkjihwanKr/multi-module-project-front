import { useState } from "react";
import SiteLayout from "../../../components/SiteLayout";
import { showStandardResponseError } from "../../../components/StandardResponseErrorModal";
import { showStandardResponseSuccess } from "../../../components/StandardResponseSuccessModal";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  sendBroadcastNotification,
  type BroadcastChannel,
  type BroadcastSeverity,
} from "../api/sendBroadcastNotification";

const channels: Array<{ value: BroadcastChannel; title: string; description: string }> = [
  { value: "IN_APP", title: "서비스 알림", description: "회원 알림함에 표시됩니다." },
  { value: "PUSH", title: "푸시 알림", description: "푸시 수신 동의 회원에게 발송합니다." },
  { value: "EMAIL", title: "이메일", description: "가입 이메일로 발송합니다." },
];

const severities: Array<{ value: BroadcastSeverity; label: string }> = [
  { value: "LOW", label: "낮음" },
  { value: "NORMAL", label: "일반" },
  { value: "HIGH", label: "높음" },
  { value: "CRITICAL", label: "긴급" },
];

export default function NotificationAdminBroadcastPage() {
  const { authorize } = useAuth();
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [channel, setChannel] = useState<BroadcastChannel>("IN_APP");
  const [severity, setSeverity] = useState<BroadcastSeverity>("NORMAL");
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!title.trim() || !message.trim() || !isConfirmed) {
      showStandardResponseError({
        code: "VALID-ERROR",
        message: "제목, 메시지 내용을 입력하고 전체 회원 발송 여부를 확인해 주세요.",
        status: 400,
      });
      return;
    }

    try {
      setIsSubmitting(true);
      await authorize((accessToken) => sendBroadcastNotification(accessToken, {
        title: title.trim(),
        message: message.trim(),
        channel,
        severity,
        broadcastId: crypto.randomUUID(),
      }));
      setTitle("");
      setMessage("");
      setIsConfirmed(false);
      showStandardResponseSuccess("전체 알림 발송 요청이 등록되었습니다.");
    } catch {
      // 공통 StandardResponseErrorModal이 API 오류를 표시합니다.
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SiteLayout>
      <section className="admin-dashboard admin-broadcast-page" aria-labelledby="admin-notification-title">
        <header className="admin-title">
          <span>ALRT</span>
          <h1 id="admin-notification-title">전체 알림 발송</h1>
          <p>전체 회원에게 서비스 소식과 중요한 안내를 발송합니다.</p>
        </header>

        <form className="admin-broadcast-layout" onSubmit={submit}>
          <section className="admin-panel admin-broadcast-compose">
            <header><h2>01 메시지 작성</h2><span>필수 입력</span></header>
            <label className="admin-compose-field">
              <span>제목 <em>{title.length} / 100</em></span>
              <input value={title} maxLength={100} placeholder="회원에게 표시할 알림 제목을 입력하세요" onChange={(event) => setTitle(event.target.value)} />
            </label>
            <label className="admin-compose-field">
              <span>메시지 내용 <em>{message.length} / 2,000</em></span>
              <textarea value={message} maxLength={2000} rows={10} placeholder="전체 회원에게 전달할 내용을 입력하세요" onChange={(event) => setMessage(event.target.value)} />
            </label>
          </section>

          <aside className="admin-broadcast-settings">
            <section className="admin-panel">
              <h2>02 발송 대상</h2>
              <div className="admin-target-card"><strong>전체 회원</strong><p>가입한 모든 회원을 대상으로 발송합니다.</p></div>
              <label className="admin-broadcast-confirm">
                <input type="checkbox" checked={isConfirmed} onChange={(event) => setIsConfirmed(event.target.checked)} />
                <span>전체 회원에게 발송하는 것을 확인했습니다.</span>
              </label>
            </section>

            <section className="admin-panel">
              <h2>03 알림 유형</h2>
              <div className="admin-broadcast-channel-list">
                {channels.map((item) => (
                  <label className={channel === item.value ? "is-selected" : ""} key={item.value}>
                    <input type="radio" name="broadcast-channel" value={item.value} checked={channel === item.value} onChange={() => setChannel(item.value)} />
                    <strong>{item.title}</strong><small>{item.description}</small>
                  </label>
                ))}
              </div>
            </section>

            <section className="admin-panel">
              <h2>04 중요도</h2>
              <select value={severity} onChange={(event) => setSeverity(event.target.value as BroadcastSeverity)} aria-label="알림 중요도">
                {severities.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </section>
          </aside>

          <section className="admin-panel admin-broadcast-preview">
            <h2>미리보기</h2>
            <article>
              <div><strong>밈커머스</strong><small>지금</small></div>
              <b>{title.trim() || "알림 제목"}</b>
              <p>{message.trim() || "알림 내용을 입력하면 이곳에서 미리 볼 수 있습니다."}</p>
            </article>
            <p>선택 채널: {channels.find((item) => item.value === channel)?.title}</p>
          </section>

          <footer className="admin-broadcast-submit">
            <p>발송 후에는 취소할 수 없습니다. 내용을 다시 확인해 주세요.</p>
            <button className="is-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? "발송 요청 중" : "전체 알림 발송"}</button>
          </footer>
        </form>
      </section>
    </SiteLayout>
  );
}
