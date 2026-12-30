'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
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
  const [overview, setOverview] = useState<{
    classes: { id: string; name: string; grade: number; studentCount: number; assignmentCount: number }[];
    totalStudents: number;
    assignments: { id: string; title: string; className: string; status: string; completions: number }[];
  } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([fetch('/api/classes'), fetch('/api/teacher/assignments')])
      .then(async ([classResponse, assignmentResponse]) => {
        const [classData, assignmentData] = await Promise.all([
          classResponse.json(),
          assignmentResponse.json(),
        ]) as [
          { error?: string; classes?: { id: string; name: string; grade: number; studentCount?: number; assignmentCount?: number }[]; totalStudents?: number },
          { error?: string; assignments?: { id: string; title: string; className: string; status: string; completions?: number }[] },
        ];
        if (!classResponse.ok || !assignmentResponse.ok || !classData.classes || !assignmentData.assignments) {
          throw new Error(classData.error || assignmentData.error || 'Unable to load teacher overview.');
        }
        return {
          classes: classData.classes.map((classroom) => ({
            ...classroom,
            studentCount: classroom.studentCount ?? 0,
            assignmentCount: classroom.assignmentCount ?? 0,
          })),
          totalStudents: classData.totalStudents ?? 0,
          assignments: assignmentData.assignments.map((assignment) => ({
            ...assignment,
            completions: assignment.completions ?? 0,
          })),
        };
      })
      .then((data) => {
        if (active) setOverview(data);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load teacher overview.');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">Welcome, {user?.name} 📚</h1>
        <p className="text-gray-400">Your classes, assignments, and student progress at a glance.</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCounter icon={<Users className="w-6 h-6" />} label="Students" value={overview?.totalStudents ?? null} color="text-indigo-400" />
        <StatCounter icon={<BookOpen className="w-6 h-6" />} label="Classes" value={overview?.classes.length ?? null} color="text-cyan-400" />
        <StatCounter icon={<FileText className="w-6 h-6" />} label="Published Assignments" value={overview?.assignments.filter((item) => item.status === 'published').length ?? null} color="text-gold-400" />
        <StatCounter icon={<TrendingUp className="w-6 h-6" />} label="Completions" value={overview?.assignments.reduce((total, item) => total + item.completions, 0) ?? null} color="text-emerald-400" />
      </div>

      {error && <p role="alert" className="mb-5 rounded-xl bg-rose-500/10 p-4 text-sm text-rose-300">{error}</p>}
      <div className="grid lg:grid-cols-2 gap-6">
        <GlassCard hover={false}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-400" /> Your Classes
            </h3>
            <Link href="/classes" className="text-sm text-indigo-300 hover:text-indigo-200">Manage classes</Link>
          </div>
          {!overview ? (
            <p className="text-sm text-gray-400">Loading class data…</p>
          ) : overview.classes.length === 0 ? (
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-6 text-center text-sm text-gray-400">
              Create a class to invite students and track their progress.
            </div>
          ) : (
            <div className="space-y-2">
              {overview.classes.slice(0, 5).map((classroom) => (
                <Link key={classroom.id} href="/classes" className="flex items-center justify-between rounded-xl border border-white/5 p-3 hover:bg-white/[0.03]">
                  <div>
                    <div className="text-sm font-medium text-white">{classroom.name}</div>
                    <div className="text-xs text-gray-500">Class {classroom.grade}</div>
                  </div>
                  <div className="text-right text-xs text-gray-400">
                    {classroom.studentCount} students · {classroom.assignmentCount} assignments
                  </div>
                </Link>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard hover={false} accentColor="gold">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-gold-400" /> Assignments
            </h3>
            <Link href="/assignments" className="text-sm text-indigo-300 hover:text-indigo-200">Manage assignments</Link>
          </div>
          {!overview ? (
            <p className="text-sm text-gray-400">Loading assignment data…</p>
          ) : overview.assignments.length === 0 ? (
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-6 text-center text-sm text-gray-400">
              Generate a quiz draft and publish it to one of your classes.
            </div>
          ) : (
            <div className="space-y-2">
              {overview.assignments.slice(0, 5).map((assignment) => (
                <Link key={assignment.id} href="/assignments" className="flex items-center justify-between rounded-xl border border-white/5 p-3 hover:bg-white/[0.03]">
                  <div>
                    <div className="text-sm font-medium text-white">{assignment.title}</div>
                    <div className="text-xs text-gray-500">{assignment.className} · {assignment.status}</div>
                  </div>
                  <div className="text-xs text-gray-400">{assignment.completions} completed</div>
                </Link>
              ))}
            </div>
          )}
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
