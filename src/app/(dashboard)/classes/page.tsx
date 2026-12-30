'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Users, BookOpen, UserPlus, GraduationCap } from 'lucide-react';
import GlassCard from '@/components/GlassCard';
import { useAuth } from '@/context/AuthContext';

interface Classroom {
  id: string;
  name: string;
  grade: number;
  joinCode?: string;
  teacherName?: string;
  studentCount?: number;
  assignmentCount?: number;
}

interface ClassroomDetail extends Classroom {
  students: {
    id: string;
    name: string;
    email: string;
    xp: number;
    completedAssignments: number;
    accuracy: number;
  }[];
  assignments: {
    id: string;
    title: string;
    subject: string;
    topic: string;
    status: 'draft' | 'published';
    completions: number;
    averageScore: number;
  }[];
}

export default function ClassesPage() {
  const { role } = useAuth();
  const [classes, setClasses] = useState<Classroom[]>([]);
  const [selectedClass, setSelectedClass] = useState<ClassroomDetail | null>(null);
  const [className, setClassName] = useState('');
  const [grade, setGrade] = useState(8);
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadClasses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/classes');
      const data = (await response.json()) as { error?: string; classes?: Classroom[] };
      if (!response.ok || !data.classes) throw new Error(data.error || 'Could not load classes.');
      setClasses(data.classes);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load classes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadClasses();
  }, [loadClasses]);

  const createClass = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', name: className, grade }),
      });
      const data = (await response.json()) as { error?: string; classroom?: Classroom };
      if (!response.ok || !data.classroom) throw new Error(data.error || 'Could not create the class.');
      setClassName('');
      setMessage(`Class created.       Share join code ${data.classroom.joinCode} with your students.`);
      await loadClasses();
    } catch (createError: unknown) {
      setError(createError instanceof Error ? createError.message : 'Could not create the class.');
    } finally {
      setSubmitting(false);
    }
  };

  const joinClass = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'join', joinCode }),
      });
      const data = (await response.json()) as { error?: string; classroom?: Classroom };
      if (!response.ok || !data.classroom) throw new Error(data.error || 'Could not join the class.');
      setJoinCode('');
      setMessage(`You joined ${data.classroom.name}.`);
      await loadClasses();
    } catch (joinError: unknown) {
      setError(joinError instanceof Error ? joinError.message : 'Could not join the class.');
    } finally {
      setSubmitting(false);
    }
  };

  const showClassDetails = async (classroom: Classroom) => {
    if (role !== 'teacher' || selectedClass?.id === classroom.id) {
      setSelectedClass(null);
      return;
    }
    setError('');
    try {
      const response = await fetch(`/api/classes?classId=${encodeURIComponent(classroom.id)}`);
      const data = (await response.json()) as { error?: string; classroom?: ClassroomDetail };
      if (!response.ok || !data.classroom) throw new Error(data.error || 'Could not load class progress.');
      setSelectedClass(data.classroom);
    } catch (detailError: unknown) {
      setError(detailError instanceof Error ? detailError.message : 'Could not load class progress.');
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <Users className="w-8 h-8 text-indigo-400" />
          {role === 'teacher' ? 'My Classes' : 'My Classes'}
        </h1>
        <p className="text-gray-400">
          {role === 'teacher'
            ? 'Create classes, share join codes, and review student progress.'
            : 'Join a teacher’s class with the code they shared with you.'}
        </p>
      </motion.div>

      {error && <p role="alert" className="mb-4 rounded-xl bg-rose-500/10 p-4 text-sm text-rose-300">{error}</p>}
      {message && <p role="status" className="mb-4 rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-300">{message}</p>}

      {role === 'teacher' ? (
        <div className="grid lg:grid-cols-3 gap-6">
          <GlassCard hover={false}>
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-gold-400" /> Create a class
            </h2>
            <form onSubmit={createClass} className="space-y-4">
              <label className="block text-sm text-gray-300">
                Class name
                <input
                  value={className}
                  onChange={(event) => setClassName(event.target.value)}
                  minLength={2}
                  maxLength={80}
                  required
                  placeholder="e.g. Grade 8 Mathematics"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-white"
                />
              </label>
              <label className="block text-sm text-gray-300">
                Grade
                <select
                  value={grade}
                  onChange={(event) => setGrade(Number(event.target.value))}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-white"
                >
                  {Array.from({ length: 7 }, (_, index) => index + 6).map((item) => (
                    <option key={item} value={item}>Class {item}</option>
                  ))}
                </select>
              </label>
              <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">
                {submitting ? 'Creating…' : 'Create class'}
              </button>
            </form>
          </GlassCard>

          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xl font-semibold text-white">Your classes</h2>
            {loading ? (
              <GlassCard hover={false}><p className="text-sm text-gray-400">Loading classes…</p></GlassCard>
            ) : classes.length === 0 ? (
              <GlassCard hover={false}>
                <p className="text-sm text-gray-400">You haven’t created a class yet.</p>
              </GlassCard>
            ) : (
              classes.map((classroom) => (
                <GlassCard key={classroom.id} hover={false}>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <button onClick={() => void showClassDetails(classroom)} className="text-left">
                      <h3 className="font-semibold text-white">{classroom.name}</h3>
                      <p className="mt-1 text-sm text-gray-400">
                        Class {classroom.grade} · {classroom.studentCount ?? 0} students · {classroom.assignmentCount ?? 0} assignments
                      </p>
                    </button>
                    <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-center">
                      <div className="text-[10px] uppercase tracking-wide text-gray-500">Join code</div>
                      <div className="font-mono font-bold tracking-widest text-gold-300">{classroom.joinCode}</div>
                    </div>
                  </div>
                </GlassCard>
              ))
            )}
          </div>
        </div>
      ) : role === 'student' ? (
        <>
          <GlassCard hover={false} className="mb-6">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-indigo-400" /> Join a class
            </h2>
            <form onSubmit={joinClass} className="flex flex-col sm:flex-row gap-3">
              <input
                value={joinCode}
                onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
                minLength={12}
                maxLength={12}
                required
                aria-label="Class join code"
                placeholder="Enter 12-character code"
                className="flex-1 rounded-xl border border-white/10 bg-slate-900 px-3 py-3 font-mono uppercase tracking-widest text-white"
              />
              <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-60">
                {submitting ? 'Joining…' : 'Join class'}
              </button>
            </form>
          </GlassCard>
          <h2 className="text-xl font-semibold text-white mb-4">Joined classes</h2>
          {loading ? (
            <GlassCard hover={false}><p className="text-sm text-gray-400">Loading classes…</p></GlassCard>
          ) : classes.length === 0 ? (
            <GlassCard hover={false}>
              <p className="text-sm text-gray-400">No classes joined yet. Ask your teacher for a join code.</p>
            </GlassCard>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {classes.map((classroom) => (
                <GlassCard key={classroom.id} hover={false}>
                  <h3 className="font-semibold text-white">{classroom.name}</h3>
                  <p className="mt-1 text-sm text-gray-400">Class {classroom.grade} · {classroom.teacherName}</p>
                  <Link href="/assignments" className="mt-4 inline-flex items-center gap-2 text-sm text-indigo-300 hover:text-indigo-200">
                    <BookOpen className="w-4 h-4" /> View assignments
                  </Link>
                </GlassCard>
              ))}
            </div>
          )}
        </>
      ) : (
        <GlassCard hover={false}><p className="text-sm text-gray-400">Class management is for teachers and students.</p></GlassCard>
      )}

      {role === 'teacher' && selectedClass && (
        <GlassCard hover={false} className="mt-6">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl font-semibold text-white">{selectedClass.name} progress</h2>
              <p className="text-sm text-gray-400">Class {selectedClass.grade} · {selectedClass.studentCount} enrolled</p>
            </div>
            <button onClick={() => setSelectedClass(null)} className="text-sm text-gray-400 hover:text-white">Close</button>
          </div>
          <h3 className="font-medium text-white mb-3">Students</h3>
          {selectedClass.students.length === 0 ? (
            <p className="mb-6 text-sm text-gray-400">No students have joined yet.</p>
          ) : (
            <div className="overflow-x-auto mb-6">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-gray-500">
                  <tr>
                    <th className="pb-3 pr-4">Student</th>
                    <th className="pb-3 pr-4">XP</th>
                    <th className="pb-3 pr-4">Completed</th>
                    <th className="pb-3">Accuracy</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedClass.students.map((student) => (
                    <tr key={student.id} className="border-t border-white/5 text-gray-300">
                      <td className="py-3 pr-4">
                        <div className="font-medium text-white">{student.name}</div>
                        <div className="text-xs text-gray-500">{student.email}</div>
                      </td>
                      <td className="py-3 pr-4">{student.xp.toLocaleString()}</td>
                      <td className="py-3 pr-4">{student.completedAssignments}</td>
                      <td className="py-3">{student.accuracy}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <h3 className="font-medium text-white mb-3">Assignments</h3>
          {selectedClass.assignments.length === 0 ? (
            <p className="text-sm text-gray-400">No assignments for this class yet.</p>
          ) : (
            <div className="space-y-2">
              {selectedClass.assignments.map((assignment) => (
                <div key={assignment.id} className="flex flex-wrap justify-between gap-3 rounded-xl border border-white/5 p-3">
                  <div>
                    <div className="text-sm font-medium text-white">{assignment.title}</div>
                    <div className="text-xs text-gray-500">{assignment.subject} · {assignment.topic} · {assignment.status}</div>
                  </div>
                  <div className="text-right text-xs text-gray-400">
                    {assignment.completions} completions · avg score {assignment.averageScore}
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      )}
    </div>
  );
}
