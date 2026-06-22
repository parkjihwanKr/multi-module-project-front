import { createContext, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { HttpError } from "../api/HttpError";
import { guestSession, requestAuthSession, requestLogout } from "../api/authSession";
import { decodeAccessTokenClaims } from "../api/jwtClaims";
import type { AccessTokenClaims, AuthStatus } from "../types";
import type { MyInfo } from "../../users/types";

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
  const accessTokenRef = useRef<string | undefined>(undefined);
  const [authStatus, setAuthStatus] = useState<AuthStatus>("checking");
  const [claims, setClaims] = useState<AccessTokenClaims>({});
  const [user, setUser] = useState<MyInfo | null>(null);

  const applyGuestSession = useCallback(() => {
    accessTokenRef.current = undefined;
    setAuthStatus("guest");
    setClaims({});
    setUser(null);
  }, []);

  const applySession = useCallback((accessToken: string) => {
    accessTokenRef.current = accessToken;
    const nextClaims = decodeAccessTokenClaims(accessToken);
    setClaims(nextClaims);
    setAuthStatus("authenticated");
    return nextClaims;
  }, []);

  useEffect(() => {
    let isActive = true;

    void requestAuthSession().then((session) => {
      if (!isActive) {
        return;
      }

      if (session.isLoggedIn && session.accessToken) {
        applySession(session.accessToken);
      } else {
        applyGuestSession();
      }
    });

    return () => {
      isActive = false;
    };
  }, [applyGuestSession, applySession]);

  const refreshAccessToken = useCallback(async () => {
    accessTokenRef.current = undefined;
    const refreshedSession = await requestAuthSession();
    if (!refreshedSession.isLoggedIn || !refreshedSession.accessToken) {
      applyGuestSession();
      throw new HttpError("Session refresh failed", 401);
    }

    return applySession(refreshedSession.accessToken);
  }, [applyGuestSession, applySession]);

  const authorize = useCallback(
    async <T,>(request: (accessToken: string) => Promise<T>): Promise<T> => {
      const accessToken = accessTokenRef.current;
      if (!accessToken) {
        throw new HttpError("Authentication required", 401);
      }

      try {
        return await request(accessToken);
      } catch (error) {
        if (!(error instanceof HttpError) || error.status !== 401) {
          throw error;
        }

        await refreshAccessToken();
        const refreshedAccessToken = accessTokenRef.current;
        if (!refreshedAccessToken) throw error;
        return request(refreshedAccessToken);
      }
    },
    [refreshAccessToken],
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
