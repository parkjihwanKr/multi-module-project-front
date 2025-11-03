import React from "react";
import styles from "./LoginModal.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  onProviderLogin: (p: "kakao" | "naver" | "google") => void;
};

export default function LoginModal({ open, onClose, onProviderLogin }: Props) {
  if (!open) return null;
  return (
      <>
        <div className={styles.backdrop} onClick={onClose} />
        <div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="login-title">
          <h2 id="login-title" className={styles.title}>다른 계정으로 로그인</h2>

          <div className={styles.iconRow}>
            {/* Kakao (활성) */}
            <button
                type="button"
                className={styles.iconBtn}
                onClick={() => onProviderLogin("kakao")}
                title="카카오로 계속하기"
                aria-label="카카오 로그인"
            >
            </button>

            {/* Naver (비활성) */}
            <button
                type="button"
                className={`${styles.iconBtn} ${styles.disabled}`}
                disabled
                title="준비 중"
                aria-label="네이버 로그인(준비 중)"
            >
            </button>

            {/* Google (비활성) */}
            <button
                type="button"
                className={`${styles.iconBtn} ${styles.disabled}`}
                disabled
                title="준비 중"
                aria-label="구글 로그인(준비 중)"
            >
            </button>
          </div>

          <div className={styles.footerRow}>
            <button type="button" onClick={onClose} className={styles.closeBtn}>닫기</button>
          </div>
        </div>
      </>
  );
}
