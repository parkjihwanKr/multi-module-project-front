import styles from "./Header.module.css";

export default function Header(
    { onLogin, onLogout }: { onLogin : () => void, onLogout: () => void }) {
  return (
      <div className={styles.wrap}>
        <button onClick={onLogin} className={styles.loginBtn}>
          로그인
        </button>
        <button onClick={onLogout} className={styles.logoutBtn}>
          로그아웃
        </button>
      </div>
  );
}