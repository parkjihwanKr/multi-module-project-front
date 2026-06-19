import SiteLayout from "../../../components/SiteLayout";
import LoginAction from "../../../components/header/LoginAction";
import { type AuthProvider, requestLogin } from "../api/authSession";

export default function LoginPage() {
  const handleProviderLogin = (provider: AuthProvider) => {
    requestLogin(provider);
  };

  return (
    <SiteLayout>
      <section className="login-page" aria-labelledby="login-page-title">
        <div className="auth-shell auth-shell-page login-page-panel">
          <h1 id="login-page-title">OAUTH 2.0 로그인</h1>
          <LoginAction onProviderLogin={handleProviderLogin} />
        </div>
      </section>
    </SiteLayout>
  );
}
