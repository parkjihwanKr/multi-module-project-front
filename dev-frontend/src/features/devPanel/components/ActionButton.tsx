// src/features/devPanel/components/ActionButton.tsx
import React from "react";

export default function ActionButton({
                                       label,
                                       onClick,
                                       loading,
                                       emphasis,
                                     }: {
  label: string;
  onClick: () => void;
  loading?: boolean;
  emphasis?: boolean;
}) {
  return (
      <button
          onClick={onClick}
          disabled={!!loading}
          className={[
            "w-full px-5 py-3 rounded-xl border transition text-sm font-medium",
            loading ? "opacity-60 cursor-not-allowed" : "hover:shadow active:scale-[0.99]",
            emphasis
                ? "bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-500"
                : "bg-zinc-800 text-zinc-100 border-zinc-700 hover:bg-zinc-700",
          ].join(" ")}
      >
        {label}
      </button>
  );
}
