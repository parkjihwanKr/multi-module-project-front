import googleIcon from "../../asset/icon/auth/google.png";
import kakaoIcon from "../../asset/icon/auth/kakaotalk.png";
import naverIcon from "../../asset/icon/auth/naver101.png";
import type { AuthProvider } from "../../features/auth/api/authSession";

type LoginProvider = {
  id: AuthProvider;
  label: string;
  icon: string;
  enabled: boolean;
};

type LoginActionProps = {
  onProviderLogin: (provider: AuthProvider) => void;
};

const providers: LoginProvider[] = [
  {
    id: "naver",
    label: "Naver",
    icon: naverIcon,
    enabled: false,
  },
  {
    id: "kakao",
    label: "Kakao",
    icon: kakaoIcon,
    enabled: true,
  },
  {
    id: "google",
    label: "Google",
    icon: googleIcon,
    enabled: false,
  },
];

export default function LoginAction({ onProviderLogin }: LoginActionProps) {
  return (
    <section className="oauth-login" aria-label="OAuth2 로그인">
      <strong>다른 계정으로 로그인</strong>
      <p>이어서 사용할 계정을 선택해 주세요.</p>
      <div className="oauth-provider-list">
        {providers.map((provider) => (
          <button
            className="oauth-provider"
            type="button"
            key={provider.id}
            onClick={() => onProviderLogin(provider.id)}
            disabled={!provider.enabled}
            aria-label={
              provider.enabled
                ? `${provider.label} OAuth2 로그인`
                : `${provider.label} 로그인 준비 중`
            }
          >
            <img src={provider.icon} alt="" aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}
