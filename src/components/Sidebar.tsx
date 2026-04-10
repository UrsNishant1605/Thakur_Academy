'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import {
  LayoutDashboard,
  MessageSquare,
  Video,
  FileText,
  Gamepad2,
  Users,
  BarChart3,
  Upload,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  User,
} from 'lucide-react';

const navItems = {
  student: [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/ai-assistant', label: 'AI Tutor', icon: MessageSquare },
    { href: '/videos', label: 'Video Library', icon: Video },
    { href: '/test-generator', label: 'Test Papers', icon: FileText },
    { href: '/games', label: 'Game Zone', icon: Gamepad2 },
  ],
  teacher: [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/upload', label: 'Upload Videos', icon: Upload },
    { href: '/videos', label: 'Video Library', icon: Video },
    { href: '/test-generator', label: 'Test Papers', icon: FileText },
    { href: '/ai-assistant', label: 'AI Assistant', icon: MessageSquare },
  ],
  admin: [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin', label: 'Analytics', icon: BarChart3 },
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/videos', label: 'Videos', icon: Video },
    { href: '/test-generator', label: 'Test Papers', icon: FileText },
    { href: '/games', label: 'Games', icon: Gamepad2 },
  ],
};

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user, role, setRole } = useAuth();

  const items = navItems[role];

  const roleColors = {
    student: 'from-indigo-500 to-indigo-600',
    teacher: 'from-emerald-500 to-emerald-600',
    admin: 'from-gold-500 to-gold-600',
  };

  return (
    <>
      <motion.aside
        animate={{ width: collapsed ? 72 : 260 }}
        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="glass-sidebar"
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-white/5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-gold-500 flex items-center justify-center flex-shrink-0">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="font-display font-bold text-lg gradient-text whitespace-nowrap"
              >
                Thakur Academy
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Role Switcher */}
        <div className="px-3 py-3 border-b border-white/5">
          <AnimatePresence>
            {!collapsed ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex gap-1 bg-white/5 rounded-xl p-1"
              >
                {(['student', 'teacher', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRole(r)}
                    className={`flex-1 text-xs py-1.5 rounded-lg capitalize font-medium transition-all ${
                      role === r
                        ? `bg-gradient-to-r ${roleColors[r]} text-white shadow-lg`
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </motion.div>
            ) : (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => {
                  const roles: ('student' | 'teacher' | 'admin')[] = ['student', 'teacher', 'admin'];
                  const idx = roles.indexOf(role);
                  setRole(roles[(idx + 1) % 3]);
                }}
                className={`w-full flex justify-center py-1.5 rounded-lg`}
              >
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${roleColors[role]} flex items-center justify-center`}>
                  <User className="w-4 h-4 text-white" />
                </div>
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
          {items.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link key={item.href} href={item.href}>
                <motion.div
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all relative group ${
                    isActive
                      ? 'bg-indigo-500/15 text-indigo-400'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-500 rounded-r-full"
                    />
                  )}
                  <item.icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-indigo-400' : ''}`} />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="text-sm font-medium whitespace-nowrap"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              </Link>
            );
          })}
        </nav>

        {/* User info + Collapse */}
        <div className="border-t border-white/5 p-3 space-y-2">
          <AnimatePresence>
            {!collapsed && user && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3 px-2 py-2"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-gold-500 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-white truncate">{user.name}</div>
                  <div className="text-xs text-gray-500 capitalize">{role}</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-sm"
                >
                  Collapse
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.aside>

      {/* Spacer to push content */}
      <motion.div
        animate={{ width: collapsed ? 72 : 260 }}
        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="flex-shrink-0 hidden md:block"
      />
    </>
  );
}
