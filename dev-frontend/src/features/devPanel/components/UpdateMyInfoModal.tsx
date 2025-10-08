import React, { useState, useEffect, useMemo } from "react";
import {apiUpdateMyInfo} from "@/features/devPanel/api/client.ts";

// === UI: Modal + Form ===
interface UpdateMyInfoModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: (user: any) => void; // receives server-returned user object
  initial?: { id?: string; address?: string; phoneNumber?: string };
}

export default function UpdateMyInfoModal({ open, onClose, onSuccess, initial }: UpdateMyInfoModalProps) {
  const [id, setId] = useState(initial?.id ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [phoneNumber, setPhoneNumber] = useState(initial?.phoneNumber ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState({ id: false, address: false, phoneNumber: false });

  useEffect(() => {
    if (open) {
      setId(initial?.id ?? "");
      setAddress(initial?.address ?? "");
      setPhoneNumber(initial?.phoneNumber ?? "");
      setError(null);
      setTouched({ id: false, address: false, phoneNumber: false });
    }
  }, [open, initial?.id, initial?.address, initial?.phoneNumber]);

  const valid = useMemo(() => {
    const idOk = id.trim().length > 0; // required
    const addrOk = address.trim().length > 0; // required
    const phoneOk = phoneNumber.trim().length > 0; // required; add regex if needed
    return idOk && addrOk && phoneOk;
  }, [id, address, phoneNumber]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ id: true, address: true, phoneNumber: true });
    if (!valid || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      const payload = { id: id.trim(), address: address.trim(), phoneNumber: phoneNumber.trim() };
      const res = await apiUpdateMyInfo(payload);
      if (!res.ok) {
        const msg = res.data?.message || `업데이트 실패 (HTTP ${res.status})`;
        setError(msg);
        return;
      }
      // normalize: prefer res.data.user if present
      const updatedUser = res.data?.user ?? res.data;
      onSuccess?.(updatedUser);
      onClose();
    } catch (err: any) {
      setError(err?.message ?? "알 수 없는 오류");
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
        <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-zinc-900 dark:text-zinc-100">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">개인정보 수정</h2>
            <button onClick={onClose} className="rounded-xl p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800" aria-label="close">✕</button>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">아이디(닉네임) <span className="text-red-500">*</span></label>
              <input
                  type="text"
                  className="w-full rounded-xl border p-2 outline-none focus:ring dark:bg-zinc-800 dark:border-zinc-700"
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, id: true }))}
                  placeholder="예: meme_master"
                  required
              />
              {touched.id && id.trim().length === 0 && (
                  <p className="mt-1 text-sm text-red-500">아이디(닉네임)는 필수입니다.</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">주소 <span className="text-red-500">*</span></label>
              <input
                  type="text"
                  className="w-full rounded-xl border p-2 outline-none focus:ring dark:bg-zinc-800 dark:border-zinc-700"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, address: true }))}
                  placeholder="예: 서울시 강남구 …"
                  required
              />
              {touched.address && address.trim().length === 0 && (
                  <p className="mt-1 text-sm text-red-500">주소는 필수입니다.</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">전화번호 <span className="text-red-500">*</span></label>
              <input
                  type="tel"
                  className="w-full rounded-xl border p-2 outline-none focus:ring dark:bg-zinc-800 dark:border-zinc-700"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, phoneNumber: true }))}
                  placeholder="예: 010-1234-5678"
                  required
              />
              {touched.phoneNumber && phoneNumber.trim().length === 0 && (
                  <p className="mt-1 text-sm text-red-500">전화번호는 필수입니다.</p>
              )}
            </div>

            {error && (
                <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-700/40 dark:bg-red-900/30 dark:text-red-200">
                  {error}
                </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button type="button" onClick={onClose} className="rounded-xl px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                취소
              </button>
              <button
                  type="submit"
                  disabled={!valid || submitting}
                  className="rounded-xl bg-black px-4 py-2 text-white disabled:opacity-50 dark:bg-white dark:text-black"
              >
                {submitting ? "저장 중…" : "저장"}
              </button>
            </div>
          </form>
        </div>
      </div>
  );
}