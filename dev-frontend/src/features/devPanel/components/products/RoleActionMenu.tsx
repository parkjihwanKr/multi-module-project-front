import React, { useEffect, useRef, useState } from "react";

type Props = {
  enabled: boolean;
  label?: string;

  onCreate?: () => void;      // 상품 생성
  onListMine?: () => void;    // 나의 상품 확인하기
  onEditMine?: () => void;    // 나의 상품 수정하기
  onDeleteMine?: () => void;  // 나의 상품 삭제

  names?: {
    create?: string;
    listMine?: string;
    editMine?: string;
    deleteMine?: string;
  };
};

export default function RoleActionMenu({
                                         enabled,
                                         label = "상품 관리",
                                         onCreate,
                                         onListMine,
                                         onEditMine,
                                         onDeleteMine,
                                         names,
                                       }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const baseBtn =
      "p-2 rounded-xl border border-zinc-700 bg-zinc-800 text-zinc-100 shadow-sm hover:bg-zinc-700 transition active:scale-[0.99]";
  const menuWrap =
      "absolute left-0 top-full mt-2 min-w-52 rounded-xl border border-zinc-700 bg-zinc-800/95 backdrop-blur shadow-lg overflow-hidden";
  const itemBtn =
      "w-full text-left px-4 py-2 text-sm hover:bg-zinc-700/60 focus:bg-zinc-700/60 transition";

  const labelCreate = names?.create ?? "상품 생성";
  const labelList = names?.listMine ?? "나의 상품 확인하기";
  const labelEdit = names?.editMine ?? "나의 상품 수정하기";
  const labelDelete = names?.deleteMine ?? "나의 상품 삭제";

  // 외부 클릭 / ESC 로 닫기
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("click", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
      <div ref={rootRef} className="relative inline-flex items-center">
        <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-disabled={!enabled}
            onClick={() => enabled && setOpen((v) => !v)}
            className={`${baseBtn} ${enabled ? "" : "opacity-50 cursor-not-allowed"}`}
            title={enabled ? "상품 관련 작업" : "권한이 필요합니다"}
        >
          {label}
        </button>

        {open && enabled && (
            <div role="menu" className={menuWrap}>
              <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); setOpen(false); onCreate?.(); }}
                  className={itemBtn}
                  role="menuitem"
                  aria-label={labelCreate}
              >
                {labelCreate}
              </button>

              <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); setOpen(false); onListMine?.(); }}
                  className={itemBtn}
                  role="menuitem"
                  aria-label={labelList}
              >
                {labelList}
              </button>

              <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); setOpen(false); onEditMine?.(); }}
                  className={itemBtn}
                  role="menuitem"
                  aria-label={labelEdit}
              >
                {labelEdit}
              </button>

              <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); setOpen(false); onDeleteMine?.(); }}
                  className={itemBtn}
                  role="menuitem"
                  aria-label={labelDelete}
              >
                {labelDelete}
              </button>
            </div>
        )}
      </div>
  );
}
