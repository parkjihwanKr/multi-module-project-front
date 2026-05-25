export type AuthSession = {
  isLoggedIn: boolean;
  username: string;
};

export async function requestLogin(): Promise<AuthSession> {
  return {
    isLoggedIn: true,
    username: "밈커머스 회원",
  };
}

export async function requestLogout(): Promise<AuthSession> {
  return {
    isLoggedIn: false,
    username: "게스트 사용자",
  };
}
