'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

export type UserRole = 'student' | 'teacher' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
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
  setRole: (role: UserRole) => void;
  login: (role: UserRole) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const mockUsers: Record<UserRole, User> = {
  student: {
    id: 'stu-001',
    name: 'Aarav Sharma',
    email: 'aarav@thakuracademy.in',
    role: 'student',
    class: 10,
    board: 'CBSE',
    subjects: ['Mathematics', 'Science', 'English', 'Social Science', 'Hindi'],
    xp: 2450,
    level: 12,
    badges: ['Quick Learner', 'Math Wizard', 'Streak Master', '100 Days'],
  },
  teacher: {
    id: 'tea-001',
    name: 'Dr. Priya Mehta',
    email: 'priya.mehta@thakuracademy.in',
    role: 'teacher',
    subjects: ['Mathematics', 'Physics'],
  },
  admin: {
    id: 'adm-001',
    name: 'Rajesh Kumar',
    email: 'admin@thakuracademy.in',
    role: 'admin',
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(mockUsers.student);
  const [role, setRoleState] = useState<UserRole>('student');

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    setUser(mockUsers[newRole]);
  };

  const login = (selectedRole: UserRole) => {
    setRole(selectedRole);
  };

  const logout = () => {
    setUser(null);
    setRoleState('student');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        setRole,
        login,
        logout,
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
