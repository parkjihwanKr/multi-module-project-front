import React, {useEffect, useMemo, useRef, useState} from "react";
import {apiPatchMyInfo} from "../../api/users/users.ts";
import {useMeStore} from "../../store/meStore.ts";
import {
  buttonGhostCls,
  buttonPrimaryCls,
  inputCls,
  labelTextCls
} from "../../common/formClasses.ts";
import ModalBase from "../../common/ModalBase.tsx";
import type { Me } from "../../store/meStore";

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
      [name, nickname, address, phoneNumber]
  );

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
          const msg = (res.data as any)?.message;
          alert(msg ?? `업데이트 실패 (HTTP ${res.status})`);
        }
        return;
      }

      const updated = (res.data ?? null) as Me | null;
      setMe(updated);

      onSuccess?.(updated);
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  return (
      <ModalBase open={open} onClose={onClose} title="개인정보 수정">
        {!me ? (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              내 정보를 불러오는 중입니다…
            </p>
        ) : (
            <form onSubmit={onSubmit}>
              <label className="mb-3 block">
                <span className={labelTextCls}>실명 name</span>
                <input
                    className={inputCls}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
              </label>

              <label className="mb-3 block">
                <span className={labelTextCls}>닉네임 nickname</span>
                <input
                    className={inputCls}
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                />
              </label>

              <label className="mb-3 block">
                <span className={labelTextCls}>주소</span>
                <input
                    className={inputCls}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                />
              </label>

              <label className="mb-4 block">
                <span className={labelTextCls}>전화번호</span>
                <input
                    className={inputCls}
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                    type="button"
                    onClick={onClose}
                    className={buttonGhostCls}
                    disabled={submitting}
                >
                  취소
                </button>
                <button
                    type="submit"
                    disabled={!valid || submitting}
                    className={buttonPrimaryCls}
                >
                  {submitting ? "저장 중…" : "저장"}
                </button>
              </div>
            </form>
        )}
      </ModalBase>
  );
}
