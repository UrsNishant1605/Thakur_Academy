'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import GlassCard from '@/components/GlassCard';
import { Send, Sparkles, Book, GraduationCap, History, Lightbulb } from 'lucide-react';
import { AI_SERVICE_UNAVAILABLE_MESSAGE } from '@/lib/ai-chat';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  subject?: string;
}

export default function AIAssistantPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('Mathematics');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const subjects = ['Mathematics', 'Science', 'English', 'Social Science', 'Hindi', 'Physics', 'Chemistry', 'Biology'];

  const suggestedQuestions = [
    { subject: 'Mathematics', question: 'Explain the quadratic formula with an example' },
    { subject: 'Science', question: 'What is photosynthesis? Explain the process step by step' },
    { subject: 'Mathematics', question: 'How to find the area of a triangle using Heron\'s formula?' },
    { subject: 'Science', question: 'Explain Newton\'s Laws of Motion with real-life examples' },
    { subject: 'English', question: 'What are the types of tenses? Give examples of each' },
    { subject: 'Social Science', question: 'What were the main causes of the French Revolution?' },
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date(),
      subject: selectedSubject,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageText,
          class: user?.class || 10,
          board: user?.board || 'CBSE',
          subject: selectedSubject,
          provider: 'gemini',
          history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json();
      if (!res.ok || typeof data.reply !== 'string' || !data.reply.trim()) {
        throw new Error('AI chat request failed');
      }

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.reply,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: AI_SERVICE_UNAVAILABLE_MESSAGE,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-3xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <Sparkles className="w-8 h-8 text-indigo-400" />
          AI Academic Tutor
        </h1>
        <p className="text-gray-400">Get instant, step-by-step explanations for any topic</p>
      </motion.div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          {/* Student Info */}
          <GlassCard delay={0.1}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-gold-500 flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">{user?.name}</div>
                <div className="text-xs text-gray-400">Class {user?.class} • {user?.board}</div>
              </div>
            </div>
          </GlassCard>

          {/* Subject Selector */}
          <GlassCard delay={0.2} hover={false}>
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Book className="w-4 h-4 text-indigo-400" />
              Select Subject
            </h3>
            <div className="space-y-1.5">
              {subjects.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSubject(s)}
                  className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-all ${
                    selectedSubject === s
                      ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </GlassCard>

          {/* Suggested Questions */}
          <GlassCard delay={0.3} hover={false}>
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-gold-400" />
              Suggested Questions
            </h3>
            <div className="space-y-2">
              {suggestedQuestions
                .filter((q) => q.subject === selectedSubject)
                .slice(0, 3)
                .map((q, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(q.question)}
                    className="w-full text-left text-xs p-2.5 rounded-lg border border-white/5 text-gray-300 hover:text-white hover:border-indigo-500/30 hover:bg-white/5 transition-all"
                  >
                    {q.question}
                  </button>
                ))}
            </div>
          </GlassCard>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-3">
          <GlassCard hover={false} className="h-[calc(100vh-200px)] flex flex-col !p-0">
            {/* Chat Header */}
            <div className="flex items-center gap-3 px-6 py-4 border-b border-white/5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center orb-container"
                style={{ background: 'radial-gradient(circle at 30% 30%, #818cf8, #6366f1)' }}
              >
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">AI Tutor — {selectedSubject}</h3>
                <p className="text-xs text-gray-400">Class {user?.class} • {user?.board} Board</p>
              </div>
              <div className="ml-auto flex items-center gap-2 text-xs text-gray-500">
                <History className="w-3.5 h-3.5" />
                {messages.length} messages
              </div>
            </div>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                  <div
                    className="w-20 h-20 rounded-2xl flex items-center justify-center animate-float"
                    style={{ background: 'radial-gradient(circle at 30% 30%, #818cf8, #6366f1)' }}
                  >
                    <Sparkles className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="text-xl font-display font-semibold text-white">
                    Hi {user?.name?.split(' ')[0]}! I&apos;m your AI Tutor
                  </h4>
                  <p className="text-gray-400 max-w-md">
                    Ask me any question about {selectedSubject} — I&apos;ll explain it step-by-step with examples
                    tailored to your Class {user?.class} {user?.board} curriculum.
                  </p>
                </div>
              )}

              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-indigo-500/20 text-white rounded-br-md'
                        : 'bg-white/5 text-gray-200 rounded-bl-md border border-white/5'
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 px-4 py-3 rounded-2xl rounded-bl-md border border-white/5">
                    <div className="flex gap-1.5">
                      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="px-6 py-4 border-t border-white/5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="flex items-center gap-3"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Ask about ${selectedSubject}...`}
                  className="input-field flex-1"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="btn-primary !px-4 !py-3 disabled:opacity-50"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
