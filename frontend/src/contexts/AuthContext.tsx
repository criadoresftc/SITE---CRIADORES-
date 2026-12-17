import * as React from 'react';
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from '@/services/api';
import { authService, type LoginPayload } from '@/services/auth.service';
import type { AuthenticatedUser } from '@/types/domain';

interface AuthContextValue {
  user: AuthenticatedUser | null;
  isLoading: boolean;
  isAdmin: boolean;
  isManagerOrAdmin: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthenticatedUser | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);

  React.useEffect(() => {
    let isMounted = true;

    async function hydrateSession(): Promise<void> {
      const token = getStoredToken();
      if (!token) {
        if (isMounted) setIsLoading(false);
        return;
      }

      try {
        const currentUser = await authService.me();
        if (isMounted) setUser(currentUser);
      } catch {
        clearStoredToken();
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void hydrateSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = React.useCallback(async (payload: LoginPayload) => {
    const result = await authService.login(payload);
    setStoredToken(result.accessToken);
    setUser(result.user);
  }, []);

  const logout = React.useCallback(() => {
    clearStoredToken();
    setUser(null);
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAdmin: user?.role === 'ADMIN',
      isManagerOrAdmin: user?.role === 'ADMIN' || user?.role === 'GESTOR',
      login,
      logout,
    }),
    [user, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider.');
  }
  return context;
}
