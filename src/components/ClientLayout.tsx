'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AuthProvider } from '@/context/AuthContext';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import Starfield from '@/components/Starfield';
import AIChatWidget from '@/components/AIChatWidget';
import PageTransition from '@/components/PageTransition';
import { ReactNode } from 'react';

function AuthenticatedContent({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) router.replace('/login');
  }, [isLoading, router, user]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-gray-400" role="status">
        Loading your account…
      </div>
    );
  }

  return (
    <>
      <Starfield />
      <div className="flex min-h-screen relative z-10">
        <Sidebar />
        <main className="flex-1 min-h-screen overflow-y-auto">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
      <AIChatWidget />
    </>
  );
}

export default function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <AuthenticatedContent>{children}</AuthenticatedContent>
    </AuthProvider>
  );
}
