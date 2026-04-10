'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import GlassCard from '@/components/GlassCard';
import StatCounter from '@/components/StatCounter';
import {
  BarChart3,
  Users,
  Video,
  FileText,
  Gamepad2,
  DollarSign,
  TrendingUp,
  Clock,
  Sparkles,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const userActivityData = [
  { name: 'Mon', students: 420, videos: 180, tests: 65, games: 120 },
  { name: 'Tue', students: 480, videos: 210, tests: 78, games: 145 },
  { name: 'Wed', students: 520, videos: 250, tests: 92, games: 160 },
  { name: 'Thu', students: 490, videos: 230, tests: 85, games: 155 },
  { name: 'Fri', students: 560, videos: 280, tests: 110, games: 190 },
  { name: 'Sat', students: 680, videos: 350, tests: 140, games: 250 },
  { name: 'Sun', students: 620, videos: 310, tests: 125, games: 220 },
];

const revenueData = [
  { name: 'Jan', revenue: 120000 },
  { name: 'Feb', revenue: 145000 },
  { name: 'Mar', revenue: 168000 },
  { name: 'Apr', revenue: 192000 },
  { name: 'May', revenue: 220000 },
  { name: 'Jun', revenue: 255000 },
  { name: 'Jul', revenue: 285000 },
  { name: 'Aug', revenue: 310000 },
  { name: 'Sep', revenue: 345000 },
  { name: 'Oct', revenue: 380000 },
  { name: 'Nov', revenue: 425000 },
  { name: 'Dec', revenue: 485000 },
];

const subjectDistribution = [
  { name: 'Mathematics', value: 30, color: '#6366f1' },
  { name: 'Science', value: 25, color: '#06b6d4' },
  { name: 'English', value: 15, color: '#10b981' },
  { name: 'Social Science', value: 12, color: '#f59e0b' },
  { name: 'Hindi', value: 8, color: '#ef4444' },
  { name: 'Physics', value: 10, color: '#8b5cf6' },
];

const topDoubts = [
  { topic: 'Quadratic Equations', subject: 'Math', count: 342, trend: 'up' },
  { topic: 'Photosynthesis', subject: 'Science', count: 289, trend: 'up' },
  { topic: 'Newton\'s Laws', subject: 'Physics', count: 256, trend: 'down' },
  { topic: 'French Revolution', subject: 'History', count: 198, trend: 'up' },
  { topic: 'Trigonometry', subject: 'Math', count: 187, trend: 'stable' },
];

const pendingApprovals = [
  { id: 1, type: 'video', title: 'Organic Chemistry Basics', teacher: 'Dr. Patel', date: '2 hours ago' },
  { id: 2, type: 'test', title: 'Class 10 Math Mock Test #12', teacher: 'Dr. Mehta', date: '5 hours ago' },
  { id: 3, type: 'video', title: 'Linear Equations — Part 2', teacher: 'Prof. Sharma', date: '1 day ago' },
  { id: 4, type: 'test', title: 'Class 9 Science Term Paper', teacher: 'Mrs. Singh', date: '1 day ago' },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-navy-900/95 border border-white/10 rounded-xl p-3 shadow-2xl backdrop-blur-xl">
        <p className="text-xs text-gray-400 mb-1">{label}</p>
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {payload.map((entry: any, i: number) => (
          <p key={i} className="text-sm font-semibold" style={{ color: entry.color }}>
            {entry.name}: {typeof entry.value === 'number' && entry.value > 1000 ? `₹${(entry.value / 1000).toFixed(0)}K` : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AdminPage() {
  const [timeRange, setTimeRange] = useState('7d');

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2 flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-indigo-400" />
            Admin Analytics
          </h1>
          <p className="text-gray-400">Real-time platform metrics and management</p>
        </div>
        <div className="flex gap-2">
          {[
            { key: '24h', label: '24h' },
            { key: '7d', label: '7 Days' },
            { key: '30d', label: '30 Days' },
            { key: '90d', label: '90 Days' },
          ].map((range) => (
            <button
              key={range.key}
              onClick={() => setTimeRange(range.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                timeRange === range.key
                  ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                  : 'border border-white/10 text-gray-400 hover:text-white'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCounter icon={<Users className="w-6 h-6" />} label="Active Students" value={2847} color="text-indigo-400" />
        <StatCounter icon={<Clock className="w-6 h-6" />} label="Watch Hours" value={1250} suffix="h" color="text-cyan-400" />
        <StatCounter icon={<FileText className="w-6 h-6" />} label="Test Completion" value={94} suffix="%" color="text-gold-400" />
        <StatCounter icon={<DollarSign className="w-6 h-6" />} label="Revenue" value={485000} prefix="₹" color="text-emerald-400" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Activity Chart */}
        <GlassCard hover={false}>
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
            Student Activity (This Week)
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={userActivityData}>
              <defs>
                <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorVideos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="students" stroke="#6366f1" fill="url(#colorStudents)" strokeWidth={2} name="Students" />
              <Area type="monotone" dataKey="videos" stroke="#06b6d4" fill="url(#colorVideos)" strokeWidth={2} name="Video Views" />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Revenue Chart */}
        <GlassCard hover={false} accentColor="gold">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-gold-400" />
            Revenue Growth (Monthly)
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(v) => `₹${v / 1000}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Revenue" />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Subject Distribution */}
        <GlassCard hover={false}>
          <h3 className="text-sm font-semibold text-white mb-4">AI Query Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={subjectDistribution}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {subjectDistribution.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {subjectDistribution.map((item) => (
              <div key={item.name} className="flex items-center gap-2 text-xs">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                <span className="text-gray-400">{item.name}</span>
                <span className="text-white ml-auto font-medium">{item.value}%</span>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Top AI Doubts */}
        <GlassCard hover={false} accentColor="cyan">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            Top AI Doubts
          </h3>
          <div className="space-y-3">
            {topDoubts.map((doubt, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs text-gray-500 w-4">{i + 1}.</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-white truncate">{doubt.topic}</div>
                  <div className="text-xs text-gray-500">{doubt.subject}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-gray-300">{doubt.count}</span>
                  {doubt.trend === 'up' && <ArrowUpRight className="w-3 h-3 text-emerald-400" />}
                  {doubt.trend === 'down' && <ArrowDownRight className="w-3 h-3 text-rose-400" />}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Game Engagement */}
        <GlassCard hover={false} accentColor="rose">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Gamepad2 className="w-4 h-4 text-rose-400" />
            Game Engagement
          </h3>
          <div className="space-y-3">
            {[
              { name: 'Quiz Blitz', sessions: 456, avgScore: 7800 },
              { name: 'Math Maze', sessions: 312, avgScore: 6500 },
              { name: 'Spell Storm', sessions: 289, avgScore: 5200 },
              { name: 'Science Lab', sessions: 234, avgScore: 7100 },
              { name: 'Formula Fighter', sessions: 198, avgScore: 8200 },
            ].map((game, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-sm text-gray-300">{game.name}</span>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-gray-500">{game.sessions} sessions</span>
                  <span className="text-gold-400 font-medium">avg {game.avgScore.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Pending Approvals */}
      <GlassCard hover={false}>
        <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-gold-400" />
          Pending Approvals ({pendingApprovals.length})
        </h3>
        <div className="space-y-2">
          {pendingApprovals.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/[0.02] transition-colors"
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                item.type === 'video' ? 'bg-cyan-500/10 text-cyan-400' : 'bg-gold-500/10 text-gold-400'
              }`}>
                {item.type === 'video' ? <Video className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-white truncate">{item.title}</div>
                <div className="text-xs text-gray-500">by {item.teacher} • {item.date}</div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors">
                  <CheckCircle className="w-4 h-4" />
                </button>
                <button className="p-2 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors">
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
