import React, { useEffect, useMemo, useRef, useState } from "react";
import { apiPatchMyInfo } from "@/features/devPanel/api/client";
import { useMeStore } from "../store/meStore";

export type UpdateMyInfoModalProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: (updated: any) => void;
};

export default function UpdateMyInfoModal({ open, onClose, onSuccess }: UpdateMyInfoModalProps) {
  const me = useMeStore((s) => s.me);
  const setMe = useMeStore((s) => s.setMe);
  const refreshMe = useMeStore((s) => s.refreshMe);

  // 폼 상태
  const [id, setId] = useState("");
  const [address, setAddress] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const verRef = useRef<number>(0);

  // 모달 오픈 시 전역 me로 초기화
  useEffect(() => {
    if (!open) return;
    if (!me) {
      void refreshMe();
      return;
    }
    setId(me.id ?? "");
    setAddress(me.address ?? "");
    setPhoneNumber(me.phoneNumber ?? "");
    verRef.current = me.ver ?? 0; // 캐시된 최신 ver 주입
  }, [open, me, refreshMe]);

  const valid = useMemo(() => id.trim() && address.trim() && phoneNumber.trim(), [id, address, phoneNumber]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || !me || submitting) return;

    setSubmitting(true);
    try {
      const res = await apiPatchMyInfo({
        id: id.trim(),
        address: address.trim(),
        phoneNumber: phoneNumber.trim(),
        ver: verRef.current, // 낙관적 락: 기대 버전 포함
      });

      if (!res.ok) {
        if (res.status === 409 || res.status === 412) {
          await refreshMe();
          alert("다른 곳에서 먼저 수정되었습니다. 화면을 새로고침 후 다시 시도해 주세요.");
        } else {
          alert(res.data?.message ?? `업데이트 실패 (HTTP ${res.status})`);
        }
        return;
      }

      const updated = res.data;
      setMe(updated);
      onSuccess?.(updated);
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  return (
      <div role="dialog" aria-modal="true" className="fixed inset-0 flex items-center justify-center p-4 bg-black/40">
        <form onSubmit={onSubmit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
          <h2 className="text-xl font-semibold">개인정보 수정</h2>

          {!me ? (
              <p className="text-sm text-gray-500">내 정보를 불러오는 중입니다…</p>
          ) : (
              <>
                <label className="block">
                  <span className="text-sm text-gray-600">닉네임 (id)</span>
                  <input
                      className="mt-1 w-full rounded-lg border p-2"
                      value={id}
                      onChange={(e) => setId(e.target.value)}
                      placeholder="닉네임"
                  />
                </label>

                <label className="block">
                  <span className="text-sm text-gray-600">주소</span>
                  <input
                      className="mt-1 w-full rounded-lg border p-2"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="주소"
                  />
                </label>

                <label className="block">
                  <span className="text-sm text-gray-600">전화번호</span>
                  <input
                      className="mt-1 w-full rounded-lg border p-2"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="010-xxxx-xxxx"
                  />
                </label>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 border">취소</button>
                  <button
                      type="submit"
                      disabled={!valid || submitting}
                      className="rounded-lg px-4 py-2 bg-black text-white disabled:opacity-50"
                  >
                    {submitting ? "저장 중…" : "저장"}
                  </button>
                </div>
              </>
          )}
        </form>
      </div>
  );
}