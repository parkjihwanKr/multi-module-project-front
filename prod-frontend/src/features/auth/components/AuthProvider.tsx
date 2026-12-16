import { createContext, type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { HttpError } from "../api/HttpError";
import { guestSession, requestAuthSession, requestLogout } from "../api/authSession";
import type { AccessTokenClaims, AuthStatus } from "../types";
import type { MyInfo } from "../../users/types";
import { getMyInfo } from "../../users/api/getMyInfo";

export type AuthContextValue = {
  authStatus: AuthStatus;
  claims: AccessTokenClaims;
  user: MyInfo | null;
  username: string;
  authorize: <T>(request: (accessToken: string) => Promise<T>) => Promise<T>;
  logout: () => Promise<void>;
  refreshAccessToken: () => Promise<AccessTokenClaims>;
  setUser: (user: MyInfo) => void;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [authStatus, setAuthStatus] = useState<AuthStatus>("checking");
  const [claims, setClaims] = useState<AccessTokenClaims>({});
  const [user, setUser] = useState<MyInfo | null>(null);

  const applyGuestSession = useCallback(() => {
    setAuthStatus("guest");
    setClaims({});
    setUser(null);
  }, []);

  const applySession = useCallback(() => {
    const nextClaims: AccessTokenClaims = {};
    setClaims(nextClaims);
    setAuthStatus("authenticated");
    return nextClaims;
  }, []);

  useEffect(() => {
    let isActive = true;

    // 세션 쿠키로 보호된 /me가 초기 로그인 상태 확인의 단일 기준이다.
    // 페이지 최초 진입에서 refresh token 복호화·Cognito 호출을 하지 않는다.
    void getMyInfo()
      .then((myInfo) => {
        if (!isActive) {
          return;
        }
        applySession();
        setUser(myInfo);
      })
      .catch(() => {
        if (isActive) {
          applyGuestSession();
        }
      });

    return () => {
      isActive = false;
    };
  }, [applyGuestSession, applySession]);

  const refreshAccessToken = useCallback(async () => {
    const refreshedSession = await requestAuthSession();
    if (!refreshedSession.isLoggedIn) {
      applyGuestSession();
      throw new HttpError("Session refresh failed", 401);
    }

    return applySession();
  }, [applyGuestSession, applySession]);

  const authorize = useCallback(
    async <T,>(request: (accessToken: string) => Promise<T>): Promise<T> => {
      if (authStatus !== "authenticated") {
        throw new HttpError("Authentication required", 401);
      }

      try {
        return await request("");
      } catch (error) {
        if (!(error instanceof HttpError) || error.status !== 401) {
          throw error;
        }

        await refreshAccessToken();
        return request("");
      }
    },
    [authStatus, refreshAccessToken],
  );

  const logout = useCallback(async () => {
    await requestLogout();
    applyGuestSession();
  }, [applyGuestSession]);

  const updateUser = useCallback((nextUser: MyInfo) => {
    setUser((currentUser) => ({
      ...currentUser,
      ...nextUser,
      role: nextUser.role ?? currentUser?.role,
    }));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      authStatus,
      claims,
      user,
      username: user?.nickname?.trim() || user?.name?.trim() || guestSession.username,
      authorize,
      logout,
      refreshAccessToken,
      setUser: updateUser,
    }),
    [authStatus, authorize, claims, logout, refreshAccessToken, updateUser, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
