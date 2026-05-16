import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { fetchCurrentUser, login as loginRequest, register as registerRequest } from "../api/auth";
import type { LoginPayload, RegisterPayload, User } from "../types/auth";
import {
  clearAuthSession,
  getAccessToken,
  getStoredUser,
  getRefreshToken,
  saveAuthSession,
} from "../utils/authStorage";

type AuthContextValue = {
  user: User | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => getStoredUser());
  const [isBootstrapping, setIsBootstrapping] = useState(false);

  const login = useCallback(async (payload: LoginPayload) => {
    const response = await loginRequest(payload);
    saveAuthSession(response.user, response.access_token, response.refresh_token);
    setUser(response.user);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const response = await registerRequest(payload);
    saveAuthSession(response.user, response.access_token, response.refresh_token);
    setUser(response.user);
  }, []);

  const logout = useCallback(() => {
    clearAuthSession();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      return;
    }

    setIsBootstrapping(true);
    try {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
      const accessToken = getAccessToken();
      const refreshToken = getRefreshToken();
      if (accessToken && refreshToken) {
        saveAuthSession(currentUser, accessToken, refreshToken);
      }
    } catch {
      logout();
    } finally {
      setIsBootstrapping(false);
    }
  }, [logout]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user && getAccessToken()),
      isBootstrapping,
      login,
      register,
      logout,
      refreshUser,
    }),
    [isBootstrapping, login, logout, refreshUser, register, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
