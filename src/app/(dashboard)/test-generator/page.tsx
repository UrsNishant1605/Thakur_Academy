'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import GlassCard from '@/components/GlassCard';
import {
  FileText,
  Sparkles,
  Loader2,
  CheckCircle,
  Printer,
} from 'lucide-react';

interface TestPaper {
  title: string;
  class: number;
  subject: string;
  difficulty: string;
  totalMarks: number;
  timeLimit: string;
  sections: {
    name: string;
    marksPerQuestion: number;
    questions: {
      number: number;
      text: string;
      options?: string[];
      type: string;
    }[];
  }[];
  solutions: {
    questionNumber: number;
    section: string;
    solution: string;
  }[];
}

export default function TestGeneratorPage() {
  const [config, setConfig] = useState({
    class: 10,
    subject: 'Mathematics',
    chapters: 'Quadratic Equations, Arithmetic Progressions',
    difficulty: 'Medium',
    questionTypes: ['MCQ', 'Short', 'Long'],
    numberOfQuestions: 10,
  });
  const [paper, setPaper] = useState<TestPaper | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSolutions, setShowSolutions] = useState(false);
  const [generationError, setGenerationError] = useState('');

  const subjects = ['Mathematics', 'Science', 'Physics', 'Chemistry', 'Biology', 'English', 'Social Science', 'Hindi'];
  const difficulties = ['Easy', 'Medium', 'Hard'];
  const classes = [6, 7, 8, 9, 10, 11, 12];

  const generateTest = async () => {
    setIsGenerating(true);
    setPaper(null);
    setGenerationError('');

    try {
      const res = await fetch('/api/generate-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok || !data.paper) {
        throw new Error(
          typeof data.error === 'string'
            ? data.error
            : 'Failed to generate test paper. Please try again.'
        );
      }
      setPaper(data.paper);
    } catch (error) {
      console.error('Generation failed:', error);
      setGenerationError(
        error instanceof Error
          ? error.message
          : 'Failed to generate test paper. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-3xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <FileText className="w-8 h-8 text-gold-400" />
          AI Test Paper Generator
        </h1>
        <p className="text-gray-400">Generate custom exam papers with AI-powered question creation and complete solutions</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Configuration Panel */}
        <GlassCard delay={0.1} hover={false}>
          <h3 className="text-lg font-semibold text-white mb-4">Test Configuration</h3>

          <div className="space-y-4">
            {/* Class */}
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Class</label>
              <select
                value={config.class}
                onChange={(e) => setConfig({ ...config, class: parseInt(e.target.value) })}
                className="input-field"
              >
                {classes.map((c) => (
                  <option key={c} value={c} className="bg-navy-900">Class {c}</option>
                ))}
              </select>
            </div>

            {/* Subject */}
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Subject</label>
              <select
                value={config.subject}
                onChange={(e) => setConfig({ ...config, subject: e.target.value })}
                className="input-field"
              >
                {subjects.map((s) => (
                  <option key={s} value={s} className="bg-navy-900">{s}</option>
                ))}
              </select>
            </div>

            {/* Chapters */}
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Chapters</label>
              <input
                value={config.chapters}
                onChange={(e) => setConfig({ ...config, chapters: e.target.value })}
                placeholder="e.g., Quadratic Equations, Trigonometry"
                className="input-field"
              />
            </div>

            {/* Difficulty */}
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Difficulty</label>
              <div className="flex gap-2">
                {difficulties.map((d) => (
                  <button
                    key={d}
                    onClick={() => setConfig({ ...config, difficulty: d })}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                      config.difficulty === d
                        ? d === 'Easy' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : d === 'Medium' ? 'bg-gold-500/20 text-gold-400 border border-gold-500/30'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : 'border border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Number of Questions */}
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Number of Questions</label>
              <input
                type="number"
                min={5}
                max={30}
                value={config.numberOfQuestions}
                onChange={(e) => setConfig({ ...config, numberOfQuestions: parseInt(e.target.value) || 10 })}
                className="input-field"
              />
            </div>

            {/* Question Types */}
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Question Types</label>
              <div className="flex gap-2">
                {['MCQ', 'Short', 'Long'].map((type) => (
                  <button
                    key={type}
                    onClick={() => {
                      setConfig({
                        ...config,
                        questionTypes: config.questionTypes.includes(type)
                          ? config.questionTypes.filter((t) => t !== type)
                          : [...config.questionTypes, type],
                      });
                    }}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                      config.questionTypes.includes(type)
                        ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                        : 'border border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={generateTest}
              disabled={isGenerating}
              className="btn-gold w-full flex items-center justify-center gap-2 !py-3.5"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Test Paper
                </>
              )}
            </button>
            {generationError && (
              <p role="alert" className="text-sm text-rose-400">
                {generationError}
              </p>
            )}
          </div>
        </GlassCard>

        {/* Generated Paper Display */}
        <div className="lg:col-span-2">
          {!paper && !isGenerating && (
            <GlassCard hover={false} className="h-[500px] flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-gold-500/20 to-amber-500/20 flex items-center justify-center mx-auto">
                  <FileText className="w-10 h-10 text-gold-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">No Test Paper Yet</h3>
                <p className="text-gray-400 text-sm max-w-md">
                  Configure your test settings and click &ldquo;Generate&rdquo; to create an AI-powered exam paper with complete solutions.
                </p>
              </div>
            </GlassCard>
          )}

          {isGenerating && (
            <GlassCard hover={false} className="h-[500px] flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center mx-auto animate-pulse">
                  <Sparkles className="w-10 h-10 text-indigo-400 animate-spin-slow" />
                </div>
                <h3 className="text-lg font-semibold text-white">Generating Test Paper...</h3>
                <p className="text-gray-400 text-sm">AI is crafting questions tailored to your specifications</p>
              </div>
            </GlassCard>
          )}

          {paper && (
            <GlassCard hover={false} className="!p-0">
              {/* Paper Header */}
              <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">{paper.title}</h2>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                    <span>Total Marks: {paper.totalMarks}</span>
                    <span>Time: {paper.timeLimit}</span>
                    <span className={`px-2 py-0.5 rounded-md ${
                      paper.difficulty === 'Easy' ? 'bg-emerald-500/20 text-emerald-400' :
                      paper.difficulty === 'Medium' ? 'bg-gold-500/20 text-gold-400' :
                      'bg-rose-500/20 text-rose-400'
                    }`}>
                      {paper.difficulty}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowSolutions(!showSolutions)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      showSolutions
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'border border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    {showSolutions ? 'Hide' : 'Show'} Solutions
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="p-2 rounded-lg border border-white/10 text-gray-400 hover:text-white transition-colors"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Paper Content */}
              <div className="px-6 py-4 max-h-[600px] overflow-y-auto space-y-6">
                {paper.sections.map((section, si) => (
                  <div key={si}>
                    <h3 className="text-sm font-semibold text-indigo-400 mb-3 uppercase tracking-wider">
                      {section.name}
                    </h3>
                    <div className="space-y-4">
                      {section.questions.map((q, qi) => (
                        <div key={qi} className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                          <div className="flex gap-3">
                            <span className="text-xs text-gray-500 font-mono w-6 flex-shrink-0">Q{q.number}.</span>
                            <div className="flex-1">
                              <p className="text-sm text-gray-200 mb-2">{q.text}</p>
                              {q.options && (
                                <div className="grid grid-cols-2 gap-2 mt-2">
                                  {q.options.map((opt, oi) => (
                                    <div key={oi} className="text-xs text-gray-400 px-3 py-1.5 rounded-lg bg-white/5">
                                      {opt}
                                    </div>
                                  ))}
                                </div>
                              )}
                              <div className="text-xs text-gray-500 mt-2">
                                [{section.marksPerQuestion} mark{section.marksPerQuestion > 1 ? 's' : ''}]
                              </div>

                              {/* Solution */}
                              {showSolutions && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  className="mt-3 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20"
                                >
                                  <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold mb-1">
                                    <CheckCircle className="w-3.5 h-3.5" />
                                    Solution
                                  </div>
                                  <p className="text-xs text-gray-300 whitespace-pre-wrap">
                                    {paper.solutions.find(s => s.questionNumber === q.number)?.solution || 'Solution not available'}
                                  </p>
                                </motion.div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
