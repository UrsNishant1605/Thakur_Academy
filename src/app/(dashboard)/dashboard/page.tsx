'use client';

import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import GlassCard from '@/components/GlassCard';
import StatCounter from '@/components/StatCounter';
import {
  BookOpen,
  Trophy,
  Flame,
  Target,
  TrendingUp,
  Clock,
  Video,
  FileText,
  Star,
  Sparkles,
  Award,
  Zap,
  Users,
  DollarSign,
  Eye,
} from 'lucide-react';

// Student Dashboard Components
function StudentDashboard() {
  const { user } = useAuth();

  return (
    <>
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-display font-bold text-white mb-2">
          Welcome back, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p className="text-gray-400">
          {user?.class && user?.board
            ? `Class ${user.class} • ${user.board} Board`
            : 'Your personal learning dashboard'}
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCounter icon={<Zap className="w-6 h-6" />} label="Total XP" value={user?.xp ?? 0} color="text-gold-400" />
        <StatCounter icon={<Flame className="w-6 h-6" />} label="Day Streak" value={0} suffix=" days" color="text-rose-400" />
        <StatCounter icon={<Trophy className="w-6 h-6" />} label="Class Rank" value={null} color="text-indigo-400" />
        <StatCounter icon={<Star className="w-6 h-6" />} label="Level" value={user?.level ?? null} color="text-emerald-400" />
      </div>

      {/* AI Insight */}
      <GlassCard className="mb-8" accentColor="gold">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-500 to-amber-600 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gold-400 mb-1">🧠 AI Insight of the Day</h3>
            <p className="text-gray-300 text-sm leading-relaxed">
              Insights will appear here after you have learning activity to review.
            </p>
          </div>
        </div>
      </GlassCard>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* Subjects Progress */}
        <div className="lg:col-span-2">
          <GlassCard hover={false}>
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-400" />
              Subject Progress
            </h3>
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-6 text-center text-sm text-gray-400">
              No subject progress yet. Start learning to see your progress here.
            </div>
          </GlassCard>
        </div>

        {/* Weekly Goals */}
        <GlassCard hover={false} accentColor="emerald">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-400" />
            Weekly Goals
          </h3>
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-6 text-center text-sm text-gray-400">
            No weekly goals set yet.
          </div>
        </GlassCard>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <GlassCard hover={false}>
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-400" />
            Recent Activity
          </h3>
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-6 text-center text-sm text-gray-400">
            No recent activity.
          </div>
        </GlassCard>

        {/* Badges */}
        <GlassCard hover={false} accentColor="gold">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-gold-400" />
            Earned Badges
          </h3>
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-6 text-center text-sm text-gray-400">
            No badges earned yet.
          </div>
        </GlassCard>
      </div>
    </>
  );
}

// Teacher Dashboard
function TeacherDashboard() {
  const { user } = useAuth();

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">Welcome, {user?.name} 📚</h1>
        <p className="text-gray-400">Teacher Dashboard • {user?.subjects?.join(', ')}</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCounter icon={<Users className="w-6 h-6" />} label="Total Students" value={null} color="text-indigo-400" />
        <StatCounter icon={<Video className="w-6 h-6" />} label="Videos Uploaded" value={null} color="text-cyan-400" />
        <StatCounter icon={<FileText className="w-6 h-6" />} label="Tests Created" value={null} color="text-gold-400" />
        <StatCounter icon={<Eye className="w-6 h-6" />} label="Total Views" value={null} color="text-emerald-400" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <GlassCard hover={false}>
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            Student Engagement This Week
          </h3>
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-6 text-center text-sm text-gray-400">
            Engagement data will appear here when students use your content.
          </div>
        </GlassCard>

        <GlassCard hover={false} accentColor="gold">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-gold-400" />
            Top Student Doubts (AI)
          </h3>
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-6 text-center text-sm text-gray-400">
            Student questions will appear here when available.
          </div>
        </GlassCard>
      </div>
    </>
  );
}

// Admin Dashboard
function AdminDashboard() {
  return (
    <>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">Admin Command Center 🎯</h1>
        <p className="text-gray-400">Platform overview and analytics</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCounter icon={<Users className="w-6 h-6" />} label="Active Students" value={null} color="text-indigo-400" />
        <StatCounter icon={<Video className="w-6 h-6" />} label="Video Hours" value={null} suffix="h" color="text-cyan-400" />
        <StatCounter icon={<FileText className="w-6 h-6" />} label="Tests Generated" value={null} color="text-gold-400" />
        <StatCounter icon={<DollarSign className="w-6 h-6" />} label="Revenue" value={null} prefix="₹" color="text-emerald-400" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <GlassCard hover={false}>
          <h3 className="text-lg font-semibold text-white mb-4">Platform Health</h3>
          <div className="text-sm text-gray-400">Platform metrics are not available yet.</div>
        </GlassCard>

        <GlassCard hover={false} accentColor="gold">
          <h3 className="text-lg font-semibold text-white mb-4">Content Stats</h3>
          <div className="text-sm text-gray-400">Content metrics are not available yet.</div>
        </GlassCard>

        <GlassCard hover={false} accentColor="emerald">
          <h3 className="text-lg font-semibold text-white mb-4">Growth</h3>
          <div className="text-sm text-gray-400">Growth metrics are not available yet.</div>
        </GlassCard>
      </div>
    </>
  );
}

export default function DashboardPage() {
  const { role } = useAuth();

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {role === 'student' && <StudentDashboard />}
      {role === 'teacher' && <TeacherDashboard />}
      {role === 'admin' && <AdminDashboard />}
    </div>
  );
}
