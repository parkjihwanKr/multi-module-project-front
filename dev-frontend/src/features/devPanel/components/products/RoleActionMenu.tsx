import {useState} from "react";

type Props = {
  enabled: boolean;                 // ROLE_ADMIN / ROLE_SELLER 인지 여부
  onCreate?: () => void;            // 상품 생성
  onListMine?: () => void;          // 나의 상품 확인하기
  onEditMine?: () => void;          // 나의 상품 수정하기
  onDeleteMine?: () => void;        // 나의 상품 삭제
  label?: string;                   // 버튼 라벨
};

/**
 * H1 우측에 위치하는 액션 버튼 + 왼쪽으로 펼쳐지는 메뉴
 * enabled=false 면 트리거 버튼은 비활성화
 */
export default function RoleActionMenu({
                                         enabled,
                                         onCreate,
                                         onListMine,
                                         onEditMine,
                                         onDeleteMine,
                                         label = "메뉴",
                                       }: Props) {
  const [open, setOpen] = useState(false);

  const baseBtn =
      "p-2 rounded-xl border border-zinc-700 bg-zinc-800 text-zinc-100 shadow-sm hover:bg-zinc-700 transition active:scale-[0.99]";
  const itemBtn =
      "px-3 py-2 rounded-xl border border-zinc-700 bg-zinc-800 text-zinc-100 shadow-sm hover:bg-zinc-700 transition";

  return (
      <div className="relative inline-flex items-center">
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

        {/* 왼쪽으로 펼쳐지는 팝오버 메뉴 */}
        {open && enabled && (
            <div
                className="absolute top-1/2 -translate-y-1/2 right-[calc(100%+8px)] flex gap-2"
                role="menu"
            >
              <button type="button" onClick={onCreate} className={itemBtn} role="menuitem">
                상품 생성
              </button>
              <button type="button" onClick={onListMine} className={itemBtn} role="menuitem">
                나의 상품 확인하기
              </button>
              <button type="button" onClick={onEditMine} className={itemBtn} role="menuitem">
                나의 상품 수정하기
              </button>
              <button type="button" onClick={onDeleteMine} className={itemBtn} role="menuitem">
                나의 상품 삭제
              </button>
            </div>
        )}
      </div>
  );
}
