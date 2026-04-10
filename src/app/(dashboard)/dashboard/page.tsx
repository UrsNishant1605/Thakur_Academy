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

  const subjects = [
    { name: 'Mathematics', progress: 78, grade: 'A', color: 'from-indigo-500 to-purple-600' },
    { name: 'Science', progress: 65, grade: 'B+', color: 'from-cyan-500 to-blue-600' },
    { name: 'English', progress: 82, grade: 'A+', color: 'from-emerald-500 to-green-600' },
    { name: 'Social Science', progress: 55, grade: 'B', color: 'from-gold-500 to-amber-600' },
    { name: 'Hindi', progress: 70, grade: 'A-', color: 'from-rose-500 to-pink-600' },
  ];

  const recentActivities = [
    { type: 'video', title: 'Quadratic Equations - Ch 4', time: '2 hours ago', icon: Video },
    { type: 'test', title: 'Science Mock Test #3', time: '5 hours ago', icon: FileText },
    { type: 'game', title: 'Quiz Blitz - Math', time: 'Yesterday', icon: Trophy },
    { type: 'ai', title: 'Doubt: Photosynthesis', time: 'Yesterday', icon: Sparkles },
  ];

  const weeklyGoals = [
    { label: 'Watch 5 videos', current: 3, target: 5 },
    { label: 'Complete 2 tests', current: 1, target: 2 },
    { label: 'Play 3 games', current: 2, target: 3 },
    { label: 'Ask 5 doubts', current: 4, target: 5 },
  ];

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
          Class {user?.class} • {user?.board} Board • Keep up the great work!
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCounter icon={<Zap className="w-6 h-6" />} label="Total XP" value={user?.xp || 2450} color="text-gold-400" />
        <StatCounter icon={<Flame className="w-6 h-6" />} label="Day Streak" value={14} suffix=" days" color="text-rose-400" />
        <StatCounter icon={<Trophy className="w-6 h-6" />} label="Class Rank" value={5} prefix="#" color="text-indigo-400" />
        <StatCounter icon={<Star className="w-6 h-6" />} label="Level" value={user?.level || 12} color="text-emerald-400" />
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
              Based on your recent activity, you&apos;re making great progress in <strong className="text-white">Mathematics</strong>!
              Consider spending more time on <strong className="text-white">Science Chapter 5</strong> — your performance there can be improved
              with focused revision. Try the AI tutor for targeted practice!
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
            <div className="space-y-4">
              {subjects.map((subject, i) => (
                <motion.div
                  key={subject.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="group"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium text-gray-300">{subject.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-500">{subject.progress}%</span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-md bg-gradient-to-r ${subject.color} text-white`}>
                        {subject.grade}
                      </span>
                    </div>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${subject.progress}%` }}
                      transition={{ duration: 1, delay: 0.5 + i * 0.1, ease: 'easeOut' }}
                      className={`h-full rounded-full bg-gradient-to-r ${subject.color}`}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Weekly Goals */}
        <GlassCard hover={false} accentColor="emerald">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-400" />
            Weekly Goals
          </h3>
          <div className="space-y-4">
            {weeklyGoals.map((goal, i) => (
              <div key={goal.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">{goal.label}</span>
                  <span className="text-gray-500">{goal.current}/{goal.target}</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(goal.current / goal.target) * 100}%` }}
                    transition={{ duration: 1, delay: 0.8 + i * 0.1 }}
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-green-600"
                  />
                </div>
              </div>
            ))}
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
          <div className="space-y-3">
            {recentActivities.map((activity, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
              >
                <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center">
                  <activity.icon className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-200 truncate">{activity.title}</div>
                  <div className="text-xs text-gray-500">{activity.time}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </GlassCard>

        {/* Badges */}
        <GlassCard hover={false} accentColor="gold">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-gold-400" />
            Earned Badges
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {(user?.badges || []).map((badge, i) => (
              <motion.div
                key={badge}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.15 }}
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-gold-500/30 transition-all cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold-500 to-amber-600 flex items-center justify-center flex-shrink-0">
                  <Star className="w-4 h-4 text-white" />
                </div>
                <span className="text-xs font-medium text-gray-300">{badge}</span>
              </motion.div>
            ))}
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
        <StatCounter icon={<Users className="w-6 h-6" />} label="Total Students" value={342} color="text-indigo-400" />
        <StatCounter icon={<Video className="w-6 h-6" />} label="Videos Uploaded" value={48} color="text-cyan-400" />
        <StatCounter icon={<FileText className="w-6 h-6" />} label="Tests Created" value={23} color="text-gold-400" />
        <StatCounter icon={<Eye className="w-6 h-6" />} label="Total Views" value={12500} color="text-emerald-400" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <GlassCard hover={false}>
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            Student Engagement This Week
          </h3>
          <div className="space-y-3">
            {[
              { label: 'Video Watch Time', value: '156 hrs', change: '+12%' },
              { label: 'Tests Attempted', value: '89', change: '+8%' },
              { label: 'AI Doubts Asked', value: '234', change: '+23%' },
              { label: 'Game Sessions', value: '178', change: '+15%' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors">
                <span className="text-sm text-gray-300">{item.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white">{item.value}</span>
                  <span className="text-xs text-emerald-400">{item.change}</span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard hover={false} accentColor="gold">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-gold-400" />
            Top Student Doubts (AI)
          </h3>
          <div className="space-y-3">
            {[
              { doubt: 'How to solve quadratic equations?', count: 34 },
              { doubt: 'Explain Newton\'s Third Law', count: 28 },
              { doubt: 'Difference between mitosis and meiosis', count: 22 },
              { doubt: 'What is the Pythagorean theorem?', count: 19 },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors">
                <span className="text-sm text-gray-300 truncate flex-1 mr-3">{item.doubt}</span>
                <span className="text-xs px-2 py-1 rounded-lg bg-gold-500/10 text-gold-400 whitespace-nowrap">
                  {item.count} asks
                </span>
              </div>
            ))}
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
        <StatCounter icon={<Users className="w-6 h-6" />} label="Active Students" value={2847} color="text-indigo-400" />
        <StatCounter icon={<Video className="w-6 h-6" />} label="Video Hours" value={1250} suffix="h" color="text-cyan-400" />
        <StatCounter icon={<FileText className="w-6 h-6" />} label="Tests Generated" value={5621} color="text-gold-400" />
        <StatCounter icon={<DollarSign className="w-6 h-6" />} label="Revenue" value={485000} prefix="₹" color="text-emerald-400" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <GlassCard hover={false}>
          <h3 className="text-lg font-semibold text-white mb-4">Platform Health</h3>
          <div className="space-y-3">
            {[
              { label: 'Uptime', value: '99.9%', color: 'text-emerald-400' },
              { label: 'Avg Response', value: '120ms', color: 'text-emerald-400' },
              { label: 'Active Sessions', value: '342', color: 'text-indigo-400' },
              { label: 'AI Queries/hr', value: '89', color: 'text-gold-400' },
            ].map((item) => (
              <div key={item.label} className="flex justify-between items-center">
                <span className="text-sm text-gray-400">{item.label}</span>
                <span className={`text-sm font-semibold ${item.color}`}>{item.value}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard hover={false} accentColor="gold">
          <h3 className="text-lg font-semibold text-white mb-4">Content Stats</h3>
          <div className="space-y-3">
            {[
              { label: 'Total Videos', value: '523' },
              { label: 'Pending Approval', value: '12' },
              { label: 'Test Papers', value: '2,341' },
              { label: 'Game Sessions Today', value: '456' },
            ].map((item) => (
              <div key={item.label} className="flex justify-between items-center">
                <span className="text-sm text-gray-400">{item.label}</span>
                <span className="text-sm font-semibold text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard hover={false} accentColor="emerald">
          <h3 className="text-lg font-semibold text-white mb-4">Growth</h3>
          <div className="space-y-3">
            {[
              { label: 'New Students (Week)', value: '+127', color: 'text-emerald-400' },
              { label: 'Retention Rate', value: '94.2%', color: 'text-emerald-400' },
              { label: 'Churn Rate', value: '1.8%', color: 'text-rose-400' },
              { label: 'NPS Score', value: '72', color: 'text-indigo-400' },
            ].map((item) => (
              <div key={item.label} className="flex justify-between items-center">
                <span className="text-sm text-gray-400">{item.label}</span>
                <span className={`text-sm font-semibold ${item.color}`}>{item.value}</span>
              </div>
            ))}
          </div>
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
