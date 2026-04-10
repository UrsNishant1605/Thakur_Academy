'use client';

import { AuthProvider } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import Starfield from '@/components/Starfield';
import AIChatWidget from '@/components/AIChatWidget';
import PageTransition from '@/components/PageTransition';
import { ReactNode } from 'react';

export default function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <Starfield />
      <div className="flex min-h-screen relative z-10">
        <Sidebar />
        <main className="flex-1 min-h-screen overflow-y-auto">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
      <AIChatWidget />
    </AuthProvider>
  );
}
