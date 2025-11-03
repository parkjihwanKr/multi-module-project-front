import React from "react";
import { useScrollTop } from "../../hooks/useScrollTop";
import styles from "./ScrollToTopButton.module.css";

type Props = {
  threshold?: number;
  targetId?: string;
  label?: string;
  className?: string;
  right?: number;
  bottom?: number;
  children?: React.ReactNode;
  variant?: "default" | "ghost" | "primary";
};

export default function ScrollToTopButton({
                                            threshold = 200,
                                            targetId,
                                            label = "맨 위로",
                                            className = "",
                                            right = 24,
                                            bottom = 24,
                                            children,
                                            variant = "default",
                                          }: Props) {
  const { visible, scrollToTop } = useScrollTop({ threshold, targetId });
  if (!visible) return null;

  const variantClass =
      variant === "ghost" ? styles.ghost :
          variant === "primary" ? styles.primary :
              "";

  return (
      <button
          type="button"
          onClick={scrollToTop}
          aria-label={label}
          title={label}
          className={[styles.root, variantClass, className].filter(Boolean).join(" ")}
          style={{ right: `${right}px`, bottom: `${bottom}px` }}
      >
        {children ?? "↑ 맨 위로"}
      </button>
  );
}
