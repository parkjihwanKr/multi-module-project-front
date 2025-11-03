import React, { useState } from "react";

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

/** MouseEventHandler로 래핑해 주는 유틸 */
function asClick(fn?: () => void): React.MouseEventHandler<HTMLButtonElement> | undefined {
  if (!fn) return undefined;
  return (e) => {
    e.preventDefault();
    fn();
  };
}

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

  const baseBtn =
      "p-2 rounded-xl border border-zinc-700 bg-zinc-800 text-zinc-100 shadow-sm hover:bg-zinc-700 transition active:scale-[0.99]";
  const itemBtn =
      "px-3 py-2 rounded-xl border border-zinc-700 bg-zinc-800 text-zinc-100 shadow-sm hover:bg-zinc-700 transition whitespace-nowrap";

  // default label name
  const labelCreate = names?.create ?? "상품 생성";
  const labelList   = names?.listMine ?? "나의 상품 확인하기";
  const labelEdit   = names?.editMine ?? "나의 상품 수정하기";
  const labelDelete = names?.deleteMine ?? "나의 상품 삭제";

  return (
      <div className="relative inline-flex items-center">
        {/* 트리거 버튼: H1 우측에 표시 */}
        <button
            type="button"
            aria-haspopup="true"
            aria-expanded={open}
            aria-disabled={!enabled}
            onClick={() => enabled && setOpen((v) => !v)}
            className={`${baseBtn} ${enabled ? "" : "opacity-50 cursor-not-allowed"}`}
            title={enabled ? "상품 관련 작업" : "권한이 필요합니다"}
        >
          {label}
        </button>

        {/* 왼쪽으로 펼쳐지는 메뉴 */}
        {open && enabled && (
            <div
                className="absolute top-1/2 -translate-y-1/2 right-[calc(100%+8px)] flex gap-2"
                role="menu"
            >
              <button
                  type="button"
                  onClick={asClick(onCreate)}
                  className={itemBtn}
                  role="menuitem"
                  aria-label={labelCreate}
              >
                {labelCreate}
              </button>

              <button
                  type="button"
                  onClick={asClick(onListMine)}
                  className={itemBtn}
                  role="menuitem"
                  aria-label={labelList}
              >
                {labelList}
              </button>

              <button
                  type="button"
                  onClick={asClick(onEditMine)}
                  className={itemBtn}
                  role="menuitem"
                  aria-label={labelEdit}
              >
                {labelEdit}
              </button>

              <button
                  type="button"
                  onClick={asClick(onDeleteMine)}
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
