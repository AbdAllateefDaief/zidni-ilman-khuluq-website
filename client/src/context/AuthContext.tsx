import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { adminFetchMe, adminLogin, ApiError, getToken, setToken } from "../api/client";
import type { AdminAccount } from "../types";

type AuthContextValue = {
  token: string | null;
  account: AdminAccount | null;
  isOwner: boolean;
  /** تعذّر جلب بيانات الحساب لسبب غير انتهاء الجلسة */
  accountFailed: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  replaceToken: (token: string) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(() => getToken());
  const [account, setAccount] = useState<AdminAccount | null>(null);
  const [accountFailed, setAccountFailed] = useState(false);

  const logout = useCallback(() => {
    setToken(null);
    setTokenState(null);
    setAccount(null);
    setAccountFailed(false);
  }, []);

  const login = useCallback(async (user: string, pass: string) => {
    const result = await adminLogin(user, pass);
    setToken(result.token);
    setTokenState(result.token);
    setAccount(result.admin);
    setAccountFailed(false);
  }, []);

  const replaceToken = useCallback((next: string) => {
    setToken(next);
    setTokenState(next);
  }, []);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    adminFetchMe()
      .then((me) => {
        if (!alive) return;
        setAccount(me);
        setAccountFailed(false);
      })
      .catch((err: unknown) => {
        if (!alive) return;
        if (err instanceof ApiError && err.status === 401) logout();
        else setAccountFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [token, logout]);

  const value = useMemo(
    () => ({
      token,
      account,
      isOwner: account?.role === "owner",
      accountFailed,
      login,
      logout,
      replaceToken,
    }),
    [token, account, accountFailed, login, logout, replaceToken]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside provider");
  return ctx;
}
