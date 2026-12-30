'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { BookOpen, CheckCircle2, ClipboardCheck, Sparkles } from 'lucide-react';
import GlassCard from '@/components/GlassCard';
import { useAuth } from '@/context/AuthContext';

interface AssignmentQuestion {
  text: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

interface Assignment {
  id: string;
  classId: string;
  className: string;
  teacherName?: string;
  title: string;
  subject: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  status?: 'draft' | 'published';
  completed?: boolean;
  questionCount?: number;
  completions?: number;
  averageScore?: number;
  questions?: AssignmentQuestion[];
}

interface ClassroomOption {
  id: string;
  name: string;
  grade: number;
}

export default function AssignmentsPage() {
  const { role } = useAuth();
  const router = useRouter();
  const [classes, setClasses] = useState<ClassroomOption[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [classId, setClassId] = useState('');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Mathematics');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const assignmentResponse = await fetch('/api/teacher/assignments');
      const assignmentData = (await assignmentResponse.json()) as {
        error?: string;
        assignments?: Assignment[];
      };
      if (!assignmentResponse.ok || !assignmentData.assignments) {
        throw new Error(assignmentData.error || 'Could not load assignments.');
      }
      setAssignments(assignmentData.assignments);

      if (role === 'teacher') {
        const classResponse = await fetch('/api/classes');
        const classData = (await classResponse.json()) as {
          error?: string;
          classes?: ClassroomOption[];
        };
        if (!classResponse.ok || !classData.classes) {
          throw new Error(classData.error || 'Could not load your classes.');
        }
        setClasses(classData.classes);
        if (!classId && classData.classes.length > 0) setClassId(classData.classes[0].id);
      }
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load assignments.');
    } finally {
      setLoading(false);
    }
  }, [classId, role]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const generateAssignment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/teacher/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate', classId, title, subject, topic, difficulty }),
      });
      const data = (await response.json()) as { error?: string; assignment?: Assignment };
      if (!response.ok || !data.assignment) throw new Error(data.error || 'Could not generate the assignment.');
      setSelectedAssignment(data.assignment);
      setTitle('');
      setMessage('Draft generated. Review the questions and answers before publishing.');
      await loadData();
    } catch (generateError: unknown) {
      setError(generateError instanceof Error ? generateError.message : 'Could not generate the assignment.');
    } finally {
      setSubmitting(false);
    }
  };

  const publishAssignment = async () => {
    if (!selectedAssignment) return;
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/teacher/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'publish', assignmentId: selectedAssignment.id }),
      });
      const data = (await response.json()) as { error?: string; assignment?: { status: 'published' } };
      if (!response.ok || !data.assignment) throw new Error(data.error || 'Could not publish the assignment.');
      setSelectedAssignment({ ...selectedAssignment, status: 'published' });
      setMessage('Assignment published for enrolled students.');
      await loadData();
    } catch (publishError: unknown) {
      setError(publishError instanceof Error ? publishError.message : 'Could not publish the assignment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-indigo-400" />
          Assignments
        </h1>
        <p className="text-gray-400">
          {role === 'teacher'
            ? 'Generate an AI quiz, review it, and publish it to one of your classes.'
            : 'Complete the quizzes your teachers have assigned to your classes.'}
        </p>
      </motion.div>

      {error && <p role="alert" className="mb-4 rounded-xl bg-rose-500/10 p-4 text-sm text-rose-300">{error}</p>}
      {message && <p role="status" className="mb-4 rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-300">{message}</p>}

      {role === 'teacher' ? (
        <div className="grid xl:grid-cols-5 gap-6">
          <div className="xl:col-span-2 space-y-6">
            <GlassCard hover={false}>
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-gold-400" /> Generate quiz assignment
              </h2>
              {classes.length === 0 ? (
                <div className="text-sm text-gray-400">
                  Create a class before generating an assignment.{' '}
                  <button onClick={() => router.push('/classes')} className="text-indigo-300 hover:text-indigo-200 underline">
                    Go to classes
                  </button>
                </div>
              ) : (
                <form onSubmit={generateAssignment} className="space-y-4">
                  <label className="block text-sm text-gray-300">
                    Assign to class
                    <select
                      value={classId}
                      onChange={(event) => setClassId(event.target.value)}
                      required
                      className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-white"
                    >
                      {classes.map((classroom) => (
                        <option key={classroom.id} value={classroom.id}>
                          {classroom.name} · Class {classroom.grade}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm text-gray-300">
                    Assignment title (optional)
                    <input
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      maxLength={100}
                      className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-white"
                      placeholder="Defaults to subject and topic"
                    />
                  </label>
                  <label className="block text-sm text-gray-300">
                    Subject
                    <input
                      value={subject}
                      onChange={(event) => setSubject(event.target.value)}
                      minLength={2}
                      maxLength={80}
                      required
                      className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-white"
                    />
                  </label>
                  <label className="block text-sm text-gray-300">
                    Topic
                    <input
                      value={topic}
                      onChange={(event) => setTopic(event.target.value)}
                      minLength={2}
                      maxLength={120}
                      required
                      className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-white"
                      placeholder="e.g. Fractions and decimals"
                    />
                  </label>
                  <label className="block text-sm text-gray-300">
                    Difficulty
                    <select
                      value={difficulty}
                      onChange={(event) => setDifficulty(event.target.value as typeof difficulty)}
                      className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-white"
                    >
                      <option>Easy</option>
                      <option>Medium</option>
                      <option>Hard</option>
                    </select>
                  </label>
                  <button type="submit" disabled={submitting || !classId} className="btn-primary w-full disabled:opacity-60">
                    {submitting ? 'Generating…' : 'Generate draft'}
                  </button>
                </form>
              )}
            </GlassCard>

            <GlassCard hover={false}>
              <h2 className="text-lg font-semibold text-white mb-4">Your assignments</h2>
              {loading ? (
                <p className="text-sm text-gray-400">Loading assignments…</p>
              ) : assignments.length === 0 ? (
                <p className="text-sm text-gray-400">No assignments yet.</p>
              ) : (
                <div className="space-y-2">
                  {assignments.map((assignment) => (
                    <button
                      key={assignment.id}
                      onClick={() => setSelectedAssignment(assignment)}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        selectedAssignment?.id === assignment.id
                          ? 'border-indigo-500/40 bg-indigo-500/10'
                          : 'border-white/5 hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="font-medium text-white">{assignment.title}</div>
                      <div className="mt-1 text-xs text-gray-400">
                        {assignment.className} · {assignment.status} · {assignment.completions ?? 0} completed
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </GlassCard>
          </div>

          <div className="xl:col-span-3">
            {selectedAssignment ? (
              <GlassCard hover={false}>
                <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                  <div>
                    <div className="text-xs uppercase tracking-wide text-indigo-300">{selectedAssignment.className}</div>
                    <h2 className="mt-1 text-xl font-semibold text-white">{selectedAssignment.title}</h2>
                    <p className="mt-1 text-sm text-gray-400">
                      {selectedAssignment.subject} · {selectedAssignment.topic} · {selectedAssignment.difficulty}
                    </p>
                  </div>
                  {selectedAssignment.status === 'draft' ? (
                    <button onClick={() => void publishAssignment()} disabled={submitting} className="btn-primary disabled:opacity-60">
                      {submitting ? 'Publishing…' : 'Approve & publish'}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" /> Published
                    </span>
                  )}
                </div>
                <div className="space-y-4">
                  {(selectedAssignment.questions || []).map((question, index) => (
                    <div key={`${selectedAssignment.id}-${index}`} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                      <p className="text-sm font-medium text-white">{index + 1}. {question.text}</p>
                      <ol className="mt-3 grid sm:grid-cols-2 gap-2">
                        {question.options.map((option, optionIndex) => (
                          <li
                            key={optionIndex}
                            className={`rounded-lg border px-3 py-2 text-xs ${
                              optionIndex === question.answerIndex
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                                : 'border-white/5 text-gray-400'
                            }`}
                          >
                            {option}
                          </li>
                        ))}
                      </ol>
                      <p className="mt-3 text-xs leading-relaxed text-gray-400">
                        <span className="font-semibold text-gray-300">Explanation:</span> {question.explanation}
                      </p>
                    </div>
                  ))}
                  {(!selectedAssignment.questions || selectedAssignment.questions.length === 0) && (
                    <p className="py-8 text-center text-sm text-gray-400">No question preview is available for this assignment.</p>
                  )}
                </div>
              </GlassCard>
            ) : (
              <GlassCard hover={false} className="flex min-h-72 flex-col items-center justify-center text-center">
                <ClipboardCheck className="mb-3 h-10 w-10 text-indigo-300" />
                <h2 className="font-semibold text-white">Review before publishing</h2>
                <p className="mt-2 max-w-md text-sm text-gray-400">
                  Generate a draft to review every AI-written question, answer, and explanation before students can see it.
                </p>
              </GlassCard>
            )}
          </div>
        </div>
      ) : role === 'student' ? (
        loading ? (
          <GlassCard hover={false}><p className="text-sm text-gray-400">Loading assignments…</p></GlassCard>
        ) : assignments.length === 0 ? (
          <GlassCard hover={false} className="text-center py-12">
            <BookOpen className="mx-auto mb-3 h-10 w-10 text-indigo-300" />
            <h2 className="font-semibold text-white">No assignments available</h2>
            <p className="mt-2 text-sm text-gray-400">Join a class or check back when your teacher publishes an assignment.</p>
          </GlassCard>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {assignments.map((assignment, index) => (
              <motion.div key={assignment.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
                <GlassCard hover={false} className="h-full flex flex-col">
                  <div className="text-xs text-indigo-300">{assignment.className} · {assignment.teacherName}</div>
                  <h2 className="mt-2 font-semibold text-white">{assignment.title}</h2>
                  <p className="mt-1 text-sm text-gray-400">{assignment.subject} · {assignment.topic}</p>
                  <p className="mt-2 text-xs text-gray-500">{assignment.difficulty} · 8 questions</p>
                  {assignment.completed ? (
                    <div className="mt-5 inline-flex items-center gap-2 text-sm text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" /> Completed
                    </div>
                  ) : (
                    <button
                      onClick={() => router.push(`/games?assignmentId=${encodeURIComponent(assignment.id)}`)}
                      className="btn-primary mt-5"
                    >
                      Start assignment
                    </button>
                  )}
                </GlassCard>
              </motion.div>
            ))}
          </div>
        )
      ) : (
        <GlassCard hover={false}><p className="text-sm text-gray-400">Assignments are available to teachers and students.</p></GlassCard>
      )}
    </div>
  );
}
