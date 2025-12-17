// src/features/devPanel/components/PatchMyRoleModal.tsx
import React, {useState} from "react";
import ModalBase from "../common/ModalBase.tsx";
import {buttonGhostCls, buttonPrimaryCls, inputCls, labelTextCls} from "../common/formClasses.ts";
import {apiRequestPatchMyRole} from "../../api/users/service.ts";

type Props = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

export default function PatchMyRoleModal({ open, onClose, onSuccess }: Props) {
  const [role, setRole] = useState("SELLER");
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) {
      setFiles([]);
      return;
    }
    if (selected.length > 3) {
      setError("파일은 최대 3개까지만 업로드할 수 있어요. 처음 3개만 선택됩니다.");
    }
    setFiles(selected.slice(0, 3));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    if (files.length < 1) {
      setError("파일을 최소 1개 이상 선택해 주세요.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const msg = "이미 역할 요청을 하셨다면, 기존의 요청은 삭제 되고 재요청됩니다. 그래도 시행하시겠습니까?";
    const ok = window.confirm(msg);
    if (!ok) return;

    // NOTE: apiRequestPatchMyRole가 files 배열을 받도록 구현되어 있어야 합니다.
    // 기존에 file 단일 인자였다면 client 함수도 함께 수정해 주세요.
    const res = await apiRequestPatchMyRole({ role, message, files });

    setSubmitting(false);

    if (res.ok) {
      onSuccess?.();
      onClose();
    } else {
      setError((res.data as any)?.message || res.statusText || "요청 처리에 실패했습니다");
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
              <option value="SELLER">SELLER</option>
              <option value="MANAGER">MANAGER</option>
              <option value="ADMIN">ADMIN</option>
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
            <span className={labelTextCls}>증빙 문서 첨부 (최소 1개, 최대 3개)</span>
            <input
                className={inputCls}
                type="file"
                multiple
                accept=".pdf,.png,.jpg,.jpeg,.heic,.webp,.txt,.doc,.docx"
                onChange={onFilesChange}
            />
            {files.length > 0 && (
                <ul className="text-xs mt-2 list-disc pl-5">
                  {files.map((f, i) => (
                      <li key={i}>{f.name}</li>
                  ))}
                </ul>
            )}
          </label>

          {error && <div className="text-sm text-red-600 mb-2">{error}</div>}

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
