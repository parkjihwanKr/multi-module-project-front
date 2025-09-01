// src/features/common/Header.tsx
import React from "react";

export default function Header({ onLogout }: { onLogout: () => void }) {
  return (
      <div className="relative h-full">
        <button
            onClick={onLogout}
            className="absolute top-0 right-0 m-3 px-4 py-2 rounded-xl
                   border border-zinc-700 bg-zinc-800 text-zinc-100
                   shadow-sm hover:bg-zinc-700 transition active:scale-[0.99]"
        >
          로그아웃
        </button>
      </div>
  );
}
