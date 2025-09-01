import React from "react";
import styles from "./Header.module.css";

export default function Header({ onLogout }: { onLogout: () => void }) {
  return (
      <div className={styles.wrap}>
        <button onClick={onLogout} className={styles.logoutBtn}>
          로그아웃
        </button>
      </div>
  );
}