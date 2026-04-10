'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import GlassCard from '@/components/GlassCard';
import {
  Users,
  Search,
  Shield,
  GraduationCap,
  BookOpen,
  Ban,
  CheckCircle,
  Mail,
} from 'lucide-react';

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  class?: number;
  status: 'active' | 'inactive' | 'suspended';
  joinDate: string;
  lastActive: string;
  xp?: number;
}

const mockUserRecords: UserRecord[] = [
  { id: '1', name: 'Aarav Sharma', email: 'aarav@email.com', role: 'student', class: 10, status: 'active', joinDate: '2025-08-15', lastActive: '2 hours ago', xp: 2450 },
  { id: '2', name: 'Diya Patel', email: 'diya@email.com', role: 'student', class: 9, status: 'active', joinDate: '2025-09-01', lastActive: '5 hours ago', xp: 3100 },
  { id: '3', name: 'Dr. Priya Mehta', email: 'priya@academy.com', role: 'teacher', status: 'active', joinDate: '2025-06-01', lastActive: '1 hour ago' },
  { id: '4', name: 'Rohan Kumar', email: 'rohan@email.com', role: 'student', class: 11, status: 'active', joinDate: '2025-10-15', lastActive: '1 day ago', xp: 1800 },
  { id: '5', name: 'Prof. Suresh Rao', email: 'suresh@academy.com', role: 'teacher', status: 'active', joinDate: '2025-05-15', lastActive: '3 hours ago' },
  { id: '6', name: 'Ananya Singh', email: 'ananya@email.com', role: 'student', class: 10, status: 'inactive', joinDate: '2025-07-20', lastActive: '2 weeks ago', xp: 890 },
  { id: '7', name: 'Karan Verma', email: 'karan@email.com', role: 'student', class: 12, status: 'suspended', joinDate: '2025-11-01', lastActive: '1 month ago', xp: 200 },
  { id: '8', name: 'Mrs. Anita Singh', email: 'anita@academy.com', role: 'teacher', status: 'active', joinDate: '2025-04-10', lastActive: '30 min ago' },
];

export default function AdminUsersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filtered = mockUserRecords.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchRole = filterRole === 'all' || u.role === filterRole;
    const matchStatus = filterStatus === 'all' || u.status === filterStatus;
    return matchSearch && matchRole && matchStatus;
  });

  const roleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <Shield className="w-3.5 h-3.5" />;
      case 'teacher': return <BookOpen className="w-3.5 h-3.5" />;
      default: return <GraduationCap className="w-3.5 h-3.5" />;
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'inactive': return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      case 'suspended': return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
      default: return '';
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-3xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <Users className="w-8 h-8 text-indigo-400" />
          User Management
        </h1>
        <p className="text-gray-400">Manage students, teachers, and admins across the platform</p>
      </motion.div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Users', value: mockUserRecords.length, color: 'text-indigo-400' },
          { label: 'Students', value: mockUserRecords.filter(u => u.role === 'student').length, color: 'text-cyan-400' },
          { label: 'Teachers', value: mockUserRecords.filter(u => u.role === 'teacher').length, color: 'text-gold-400' },
          { label: 'Active', value: mockUserRecords.filter(u => u.status === 'active').length, color: 'text-emerald-400' },
        ].map((stat) => (
          <GlassCard key={stat.label} className="text-center !py-4">
            <div className={`text-2xl font-display font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-gray-400 mt-1">{stat.label}</div>
          </GlassCard>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search users..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="input-field w-auto"
        >
          <option value="all" className="bg-navy-900">All Roles</option>
          <option value="student" className="bg-navy-900">Students</option>
          <option value="teacher" className="bg-navy-900">Teachers</option>
          <option value="admin" className="bg-navy-900">Admins</option>
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="input-field w-auto"
        >
          <option value="all" className="bg-navy-900">All Status</option>
          <option value="active" className="bg-navy-900">Active</option>
          <option value="inactive" className="bg-navy-900">Inactive</option>
          <option value="suspended" className="bg-navy-900">Suspended</option>
        </select>
      </div>

      {/* Users Table */}
      <GlassCard hover={false} className="!p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left text-xs font-medium text-gray-400 px-6 py-3">User</th>
                <th className="text-left text-xs font-medium text-gray-400 px-4 py-3">Role</th>
                <th className="text-left text-xs font-medium text-gray-400 px-4 py-3">Status</th>
                <th className="text-left text-xs font-medium text-gray-400 px-4 py-3 hidden md:table-cell">Last Active</th>
                <th className="text-left text-xs font-medium text-gray-400 px-4 py-3 hidden lg:table-cell">Joined</th>
                <th className="text-right text-xs font-medium text-gray-400 px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user, i) => (
                <motion.tr
                  key={user.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-gold-500 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-white">{user.name}</div>
                        <div className="text-xs text-gray-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium capitalize px-2.5 py-1 rounded-lg bg-white/5 text-gray-300">
                      {roleIcon(user.role)}
                      {user.role}
                      {user.class && <span className="text-gray-500">• Class {user.class}</span>}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2.5 py-1 rounded-lg border capitalize ${statusColor(user.status)}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400 hidden md:table-cell">{user.lastActive}</td>
                  <td className="px-4 py-3 text-xs text-gray-500 hidden lg:table-cell">{user.joinDate}</td>
                  <td className="px-6 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors" title="Email">
                        <Mail className="w-3.5 h-3.5" />
                      </button>
                      {user.status !== 'suspended' ? (
                        <button className="p-1.5 rounded-lg hover:bg-rose-500/10 text-gray-400 hover:text-rose-400 transition-colors" title="Suspend">
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button className="p-1.5 rounded-lg hover:bg-emerald-500/10 text-gray-400 hover:text-emerald-400 transition-colors" title="Reactivate">
                          <CheckCircle className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
