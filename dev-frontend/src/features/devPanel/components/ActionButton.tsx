import React from "react";
import styles from "./ActionButton.module.css";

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
  const cls = [
    styles.button,
    emphasis ? styles.emphasis : "",
    loading ? styles.disabled : "",
  ]
  .filter(Boolean)
  .join(" ");

  return (
      <button onClick={onClick} disabled={!!loading} className={cls}>
        {label}
      </button>
  );
}
