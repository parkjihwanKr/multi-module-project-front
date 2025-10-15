// src/features/devPanel/components/PatchMyRoleModal.tsx
import React, { useState } from "react";
import ModalBase from "../../common/ModalBase";
import { inputCls, labelTextCls, buttonPrimaryCls, buttonGhostCls } from "../../common/formClasses";
import { apiRequestPatchMyRole } from "../../api/client";

type Props = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

export default function PatchMyRoleModal({ open, onClose, onSuccess }: Props) {
  const [role, setRole] = useState("user");
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<File | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError(null);
    const res = await apiRequestPatchMyRole({
      role,
      message,
      file,
      updatedAt: Date.now(),
    });
    setSubmitting(false);

    if (res.ok) {
      onSuccess?.();
      onClose();
    } else {
      setError((res.data as any)?.error || res.statusText || "요청 처리에 실패했습니다");
    }
  }

  return (
      <ModalBase open={open} onClose={onClose} title="나의 권한을 수정">
        <form onSubmit={onSubmit}>
          <label className="mb-3 block">
            <span className={labelTextCls}>역할</span>
            <select
                className={inputCls}
                value={role}
                onChange={(e) => setRole(e.target.value)}
            >
              <option value="user">user</option>
              <option value="manager">manager</option>
              <option value="admin">admin</option>
            </select>
          </label>

          <label className="mb-3 block">
            <span className={labelTextCls}>사유 메시지</span>
            <textarea
                className={inputCls}
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="권한 변경 요청 사유를 입력하세요"
            />
          </label>

          <label className="mb-4 block">
            <span className={labelTextCls}>나의 권한을 수정하기 위한 특정 문서 첨부</span>
            <input
                className={inputCls}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.heic,.webp,.txt,.doc,.docx"
                onChange={(e) => setFile(e.target.files?.[0])}
            />
            {file && <div className="text-xs mt-2">{file.name}</div>}
          </label>

          {error && <div className="text-sm text-red-600 mb-2">{error}</div>}

          {/**테스트**/}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className={buttonGhostCls} disabled={submitting}>
              취소
            </button>
            <button type="submit" className={buttonPrimaryCls} disabled={submitting}>
              {submitting ? "요청 중…" : "권한 수정 요청"}
            </button>
          </div>
        </form>
      </ModalBase>
  );
}
