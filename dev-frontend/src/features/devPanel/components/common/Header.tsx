import styles from "./Header.module.css";

export default function Header(
    { onLogin, onLogout }: { onLogin : () => void, onLogout: () => void }) {
  return (
      <div className={styles.wrap}>
        <button onClick={onLogin} className={styles.loginBtn}>
          Login
        </button>
        <button onClick={onLogout} className={styles.logoutBtn}>
          Logout
        </button>
      </div>
  );
}