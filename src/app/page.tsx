'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Starfield from '@/components/Starfield';
import {
  GraduationCap,
  Sparkles,
  Video,
  FileText,
  Gamepad2,
  BarChart3,
  ArrowRight,
  Zap,
  Shield,
  Clock,
} from 'lucide-react';

const features = [
  {
    icon: Sparkles,
    title: '24/7 AI Tutor',
    description: 'Get instant help with any doubt. Our AI tutor explains concepts step-by-step with examples tailored to your class and board.',
    color: 'from-indigo-500 to-purple-600',
    accent: 'text-indigo-400',
  },
  {
    icon: Video,
    title: 'Video Lectures',
    description: 'HD video lessons organized by class, subject, and chapter. Watch at your own pace with speed controls and bookmarks.',
    color: 'from-cyan-500 to-blue-600',
    accent: 'text-cyan-400',
  },
  {
    icon: FileText,
    title: 'Smart Test Papers',
    description: 'AI generates exam papers with full solutions. Choose your class, subject, chapters, and difficulty — ready in seconds.',
    color: 'from-gold-500 to-amber-600',
    accent: 'text-gold-400',
  },
  {
    icon: Gamepad2,
    title: 'Game-Based Learning',
    description: '7 educational mini-games that make studying fun. Earn XP, climb leaderboards, and unlock badges while revising.',
    color: 'from-rose-500 to-pink-600',
    accent: 'text-rose-400',
  },
  {
    icon: BarChart3,
    title: 'Personal Dashboard',
    description: 'Track your progress, video watch time, test scores, and XP — all in one beautifully designed dashboard.',
    color: 'from-emerald-500 to-green-600',
    accent: 'text-emerald-400',
  },
  {
    icon: Shield,
    title: 'Analytics & Insights',
    description: 'Teachers and admins get real-time analytics on student engagement, performance trends, and AI usage patterns.',
    color: 'from-violet-500 to-indigo-600',
    accent: 'text-violet-400',
  },
];

const stats = [
  { value: '10K+', label: 'Students' },
  { value: '500+', label: 'Video Lessons' },
  { value: '24/7', label: 'AI Support' },
  { value: '98%', label: 'Satisfaction' },
];

export default function Home() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      <Starfield />

      {/* Hero Section */}
      <section className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div className="max-w-6xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 text-indigo-400 text-sm mb-8"
          >
            <Zap className="w-4 h-4" />
            <span>AI-Powered Education for Classes 6-12</span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-5xl md:text-7xl font-display font-bold leading-tight mb-6"
          >
            <span className="text-white">Learn Smarter with</span>
            <br />
            <span className="gradient-text">Thakur Academy</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            The most premium AI-powered learning platform for Indian school students.
            Video lectures, instant AI tutoring, smart test papers, and gamified revision — all in one place.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Link href="/dashboard">
              <button className="btn-primary flex items-center gap-2 text-lg px-8 py-4">
                Enter Dashboard
                <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
            <Link href="/register">
              <button className="px-8 py-4 rounded-xl border border-white/10 text-white hover:bg-white/5 transition-all text-lg">
                Create Account
              </button>
            </Link>
            <Link href="/ai-assistant">
              <button className="px-8 py-4 rounded-xl border border-white/10 text-white hover:bg-white/5 transition-all flex items-center gap-2 text-lg">
                <Sparkles className="w-5 h-5 text-gold-400" />
                Try AI Tutor
              </button>
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl md:text-3xl font-bold font-display text-white">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-6 h-10 border-2 border-white/20 rounded-full flex justify-center pt-2"
          >
            <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gold-500/20 bg-gold-500/10 text-gold-400 text-sm mb-4">
              <Clock className="w-4 h-4" />
              Everything You Need
            </div>
            <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-4">
              One Platform, Infinite Possibilities
            </h2>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">
              Built specifically for CBSE/ICSE students to excel in their academics
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4, scale: 1.02 }}
                className="glass-card group cursor-pointer"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass-card p-12 md:p-16"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-gold-500 flex items-center justify-center mx-auto mb-6">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
              Ready to Start Learning?
            </h2>
            <p className="text-gray-400 text-lg mb-8 max-w-lg mx-auto">
              Join thousands of students already using Thakur Academy to ace their exams.
            </p>
            <Link href="/dashboard">
              <button className="btn-gold text-lg px-10 py-4 flex items-center gap-2 mx-auto">
                Get Started Now
                <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-gold-500 flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-semibold text-white">Thakur Academy</span>
          </div>
          <p className="text-sm text-gray-500">
            © 2026 Thakur Academy. Built with ❤️ for Indian students.
          </p>
        </div>
      </footer>
    </div>
  );
}
