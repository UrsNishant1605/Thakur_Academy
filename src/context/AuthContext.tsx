'use client';

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';

export type UserRole = 'student' | 'teacher' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  class?: number;
  board?: string;
  subjects?: string[];
  xp?: number;
  level?: number;
  badges?: string[];
}

interface AuthContextType {
  user: User | null;
  role: UserRole;
  isLoading: boolean;
  logout: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const response = await fetch('/api/auth/session');
    if (response.status === 401) {
      setUser(null);
      return null;
    }
    if (!response.ok) throw new Error('Unable to load your account.');
    const data = (await response.json()) as { user: User };
    setUser(data.user);
    return data.user;
  }, []);

  useEffect(() => {
    let active = true;

    refreshUser()
      .then(() => {
        if (active) setIsLoading(false);
      })
      .catch((error: unknown) => {
        console.error('Failed to load the account session:', error);
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshUser]);

  const logout = useCallback(async () => {
    const response = await fetch('/api/auth/logout', { method: 'POST' });
    if (!response.ok) throw new Error('Unable to sign out.');
    setUser(null);
    window.location.assign('/');
  }, []);

  const role = user?.role ?? 'student';

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isLoading,
        logout,
        refreshUser,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
