import React, {useEffect, useMemo, useRef, useState} from "react";
import {apiPatchMyInfo} from "@/features/devPanel/api/client";
import {useMeStore} from "../store/meStore";

export type PatchMyInfoModalProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: (updated: any) => void;
};

export default function PatchMyInfoModal({ open, onClose, onSuccess }: PatchMyInfoModalProps) {
  const me = useMeStore((s) => s.me);
  const setMe = useMeStore((s) => s.setMe);
  const refreshMe = useMeStore((s) => s.refreshMe);

  // 폼 상태
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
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
    setName(me.name ?? "");
    setNickname(me.nickname ?? "");
    setAddress(me.address ?? "");
    setPhoneNumber(me.phoneNumber ?? "");
    verRef.current = me.ver ?? 0; // 캐시된 최신 ver 주입
  }, [open, me, refreshMe]);

  const valid = useMemo(
      () => name.trim() && address.trim() && phoneNumber.trim(),
      [name, nickname, address, phoneNumber]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || !me || submitting) return;

    setSubmitting(true);
    try {
      const res = await apiPatchMyInfo({
        name: name.trim(),
        nickname: nickname.trim(),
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
      <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      >
        <form
            onSubmit={onSubmit}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-zinc-900 dark:text-zinc-100"
        >
          {/* 헤더 */}
          <div className="mb-4 relative flex items-center justify-center">
            <h2 className="absolute left-1/2 -translate-x-1/2 text-lg font-semibold">개인정보 수정</h2>
            <button
                onClick={onClose}
                className="ml-auto rounded-xl p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                aria-label="close"
            >
              ✕
            </button>
          </div>

          {!me ? (
              <p className="text-sm text-zinc-600 dark:text-zinc-400">내 정보를 불러오는 중입니다…</p>
          ) : (
              <>
              <label className="mb-3 block">
              <span className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                실명 (name)
              </span>
                  <input
                      className="mt-1 w-full rounded-xl border border-zinc-300 p-2 outline-none
                           focus:ring focus:ring-zinc-200
                           dark:bg-zinc-800 dark:border-zinc-700"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="닉네임"
                  />
                </label>
                <label className="mb-3 block">
              <span className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                닉네임 (nickname)
              </span>
                  <input
                      className="mt-1 w-full rounded-xl border border-zinc-300 p-2 outline-none
                           focus:ring focus:ring-zinc-200
                           dark:bg-zinc-800 dark:border-zinc-700"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="닉네임"
                  />
                </label>
                <label className="mb-3 block">
                  <span
                      className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">주소</span>
                  <input
                      className="mt-1 w-full rounded-xl border border-zinc-300 p-2 outline-none
                           focus:ring focus:ring-zinc-200
                           dark:bg-zinc-800 dark:border-zinc-700"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="주소"
                  />
                </label>
                <label className="mb-4 block">
                  <span
                      className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">전화번호</span>
                  <input
                      className="mt-1 w-full rounded-xl border border-zinc-300 p-2 outline-none
                           focus:ring focus:ring-zinc-200
                           dark:bg-zinc-800 dark:border-zinc-700"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="010-xxxx-xxxx"
                  />
                </label>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                      type="button"
                      onClick={onClose}
                      className="rounded-xl px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    취소
                  </button>
                  <button
                      type="submit"
                      disabled={!valid || submitting}
                      className="rounded-xl bg-black px-4 py-2 text-white disabled:opacity-50
                           dark:bg-white dark:text-black"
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
