import { requestLogin } from "../../features/auth/api/authSession";

type LoginProvider = {
  id: "kakao" | "naver" | "google";
  label: string;
  oauthPath: string;
};

type LoginActionProps = {
  onLoginComplete: (username: string) => void;
};

const providers: LoginProvider[] = [
  {
    id: "kakao",
    label: "Kakao",
    oauthPath: "/oauth2/authorization/kakao",
  },
  {
    id: "naver",
    label: "Naver",
    oauthPath: "/oauth2/authorization/naver",
  },
  {
    id: "google",
    label: "Google",
    oauthPath: "/oauth2/authorization/google",
  },
];

export default function LoginAction({ onLoginComplete }: LoginActionProps) {
  const handleProviderLogin = async () => {
    const session = await requestLogin();
    onLoginComplete(session.username);
  };

  return (
    <section className="oauth-login" aria-label="OAuth2 로그인">
      <strong>OAuth2 로그인</strong>
      <p>자주 쓰는 계정으로 빠르게 로그인하세요.</p>
      <div className="oauth-provider-list">
        {providers.map((provider) => (
          <a
            className={`oauth-provider oauth-${provider.id}`}
            href={provider.oauthPath}
            key={provider.id}
            onClick={(event) => {
              event.preventDefault();
              void handleProviderLogin();
            }}
            aria-label={`${provider.label} OAuth2 로그인`}
          >
            <span aria-hidden="true">{provider.label.slice(0, 1)}</span>
            {provider.label}
          </a>
        ))}
      </div>
    </section>
  );
}
