'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import GlassCard from '@/components/GlassCard';
import { useAuth } from '@/context/AuthContext';
import {
  Gamepad2,
  Trophy,
  Zap,
  Star,
  ArrowRight,
  Medal,
  Flame,
  Crown,
  Target,
  Brain,
  Beaker,
  History,
  Swords,
  Grid3X3,
} from 'lucide-react';

interface Game {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  category: string;
}

const games: Game[] = [
  {
    id: 'quiz-blitz',
    name: 'Quiz Blitz',
    description: 'Timed MCQ challenge with streak bonuses. Answer fast, score high!',
    icon: <Zap className="w-7 h-7" />,
    color: 'from-indigo-500 to-purple-600',
    category: 'General',
  },
  {
    id: 'math-maze',
    name: 'Math Maze',
    description: 'Solve equations to navigate through an ever-changing maze.',
    icon: <Target className="w-7 h-7" />,
    color: 'from-cyan-500 to-blue-600',
    category: 'Mathematics',
  },
  {
    id: 'spell-storm',
    name: 'Spell Storm',
    description: 'Vocabulary challenges — spell words correctly under time pressure.',
    icon: <Brain className="w-7 h-7" />,
    color: 'from-emerald-500 to-green-600',
    category: 'English',
  },
  {
    id: 'science-lab',
    name: 'Science Lab Sim',
    description: 'Interactive physics & chemistry simulations. Mix, measure, observe!',
    icon: <Beaker className="w-7 h-7" />,
    color: 'from-gold-500 to-amber-600',
    category: 'Science',
  },
  {
    id: 'history-timeline',
    name: 'History Timeline',
    description: 'Drag and drop historical events into the correct chronological order.',
    icon: <History className="w-7 h-7" />,
    color: 'from-rose-500 to-pink-600',
    category: 'Social Science',
  },
  {
    id: 'formula-fighter',
    name: 'Formula Fighter',
    description: 'Flashcard battle — recall formulas faster than the clock!',
    icon: <Swords className="w-7 h-7" />,
    color: 'from-violet-500 to-indigo-600',
    category: 'Mathematics',
  },
  {
    id: 'crossword-challenge',
    name: 'Crossword Challenge',
    description: 'AI-generated subject crosswords. Test your knowledge creatively!',
    icon: <Grid3X3 className="w-7 h-7" />,
    color: 'from-teal-500 to-cyan-600',
    category: 'General',
  },
];

interface LeaderboardPlayer {
  rank: number;
  name: string;
  xp: number;
  gamesPlayed: number;
  bestStreak: number;
}

interface PlayerStats {
  xp: number;
  rank: number | null;
  gamesPlayed: number;
  accuracy: number;
  bestStreak: number;
}

interface QuizQuestion {
  number: number;
  text: string;
  options: string[];
}

interface QuizAnswerResult {
  correct: boolean;
  correctAnswerIndex: number;
  explanation: string;
  score: number;
  streak: number;
  answeredCount: number;
  completed: boolean;
  xpEarned: number;
  nextQuestion: QuizQuestion | null;
}

function QuizBlitzGame({
  onBack,
  assignmentId,
}: {
  onBack: () => void;
  assignmentId?: string;
}) {
  const { refreshUser } = useAuth();
  const [studentClass, setStudentClass] = useState(8);
  const [subject, setSubject] = useState('Mathematics');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(8);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answerFeedback, setAnswerFeedback] = useState<QuizAnswerResult | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [error, setError] = useState('');

  const startRound = useCallback(async () => {
    setIsStarting(true);
    setError('');

    try {
      const response = await fetch('/api/games/quiz-blitz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          assignmentId
            ? { action: 'start', assignmentId }
            : { action: 'start', class: studentClass, subject, topic, difficulty },
        ),
      });
      const data = (await response.json()) as {
        error?: string;
        sessionId?: string;
        question?: QuizQuestion;
        questionNumber?: number;
        totalQuestions?: number;
      };
      if (!response.ok || !data.sessionId || !data.question) {
        throw new Error(data.error || 'Could not start the quiz.');
      }

      setSessionId(data.sessionId);
      setQuestion(data.question);
      setQuestionNumber(data.questionNumber || 1);
      setTotalQuestions(data.totalQuestions || 8);
      setScore(0);
      setStreak(0);
      setTimeLeft(15);
      setSelectedAnswer(null);
      setAnswerFeedback(null);
      setGameOver(false);
    } catch (startError: unknown) {
      setError(startError instanceof Error ? startError.message : 'Could not start the quiz.');
    } finally {
      setIsStarting(false);
    }
  }, [assignmentId, difficulty, studentClass, subject, topic]);

  const startGame = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void startRound();
  };

  useEffect(() => {
    if (assignmentId && !sessionId) void startRound();
  }, [assignmentId, sessionId, startRound]);

  const submitAnswer = useCallback(
    async (answerIndex: number | null) => {
      if (!sessionId || isSubmitting) return;
      setIsSubmitting(true);
      setError('');

      try {
        const response = await fetch('/api/games/quiz-blitz', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'answer',
            sessionId,
            questionIndex: questionNumber - 1,
            answerIndex,
          }),
        });
        const data = (await response.json()) as QuizAnswerResult & { error?: string };
        if (!response.ok) throw new Error(data.error || 'Could not record your answer.');

        setAnswerFeedback(data);
        setSelectedAnswer(answerIndex);
        setScore(data.score);
        setStreak(data.streak);
        await new Promise<void>((resolve) => window.setTimeout(resolve, 1100));

        if (data.completed) {
          void refreshUser().catch((refreshError: unknown) => {
            console.error('Failed to refresh XP after Quiz Blitz:', refreshError);
          });
          setGameOver(true);
        } else if (data.nextQuestion) {
          setQuestion(data.nextQuestion);
          setQuestionNumber(data.answeredCount + 1);
          setTimeLeft(15);
          setSelectedAnswer(null);
          setAnswerFeedback(null);
        }
      } catch (answerError: unknown) {
        setError(answerError instanceof Error ? answerError.message : 'Could not record your answer.');
      } finally {
        setIsSubmitting(false);
      }
    },
    [isSubmitting, questionNumber, refreshUser, sessionId],
  );

  useEffect(() => {
    if (
      !sessionId ||
      gameOver ||
      isStarting ||
      isSubmitting ||
      selectedAnswer !== null ||
      answerFeedback
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (timeLeft <= 1) {
        setTimeLeft(0);
        void submitAnswer(null);
      } else {
        setTimeLeft((remaining) => remaining - 1);
      }
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [
    answerFeedback,
    gameOver,
    isStarting,
    isSubmitting,
    selectedAnswer,
    sessionId,
    submitAnswer,
    timeLeft,
  ]);

  const resetGame = () => {
    setSessionId(null);
    setQuestion(null);
    setQuestionNumber(1);
    setScore(0);
    setStreak(0);
    setTimeLeft(15);
    setSelectedAnswer(null);
    setAnswerFeedback(null);
    setGameOver(false);
    setError('');
  };

  if (!sessionId) {
    if (assignmentId) {
      return (
        <div className="p-6 lg:p-8 max-w-3xl mx-auto">
          <GlassCard hover={false} className="text-center py-12">
            <div className="text-5xl mb-4">📝</div>
            <h2 className="text-2xl font-display font-bold text-white mb-2">Assigned Quiz Blitz</h2>
            <p className="text-sm text-gray-400">
              {isStarting ? 'Loading your assignment…' : error || 'Preparing your quiz…'}
            </p>
            {error && (
              <button onClick={onBack} className="btn-primary mt-6">Back to games</button>
            )}
          </GlassCard>
        </div>
      );
    }

    return (
      <div className="p-6 lg:p-8 max-w-3xl mx-auto">
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6 transition-colors">
          ← Back to Games
        </button>
        <GlassCard hover={false}>
          <div className="mb-6 text-center">
            <div className="text-5xl mb-3">⚡</div>
            <h2 className="text-2xl font-display font-bold text-white mb-2">Create your Quiz Blitz</h2>
            <p className="text-sm text-gray-400">AI will create a fresh, eight-question round. No study material upload needed.</p>
          </div>
          <form onSubmit={startGame} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="text-sm text-gray-300">
                Class
                <select
                  value={studentClass}
                  onChange={(event) => setStudentClass(Number(event.target.value))}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-white"
                >
                  {Array.from({ length: 7 }, (_, index) => index + 6).map((grade) => (
                    <option key={grade} value={grade}>Class {grade}</option>
                  ))}
                </select>
              </label>
              <label className="text-sm text-gray-300">
                Subject
                <input
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  maxLength={80}
                  required
                  className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-white"
                  placeholder="e.g. Mathematics"
                />
              </label>
            </div>
            <label className="block text-sm text-gray-300">
              Topic
              <input
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                minLength={2}
                maxLength={120}
                required
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-white"
                placeholder="e.g. Linear equations"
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
            {error && <p role="alert" className="text-sm text-rose-400">{error}</p>}
            <button type="submit" disabled={isStarting} className="btn-primary w-full disabled:opacity-60">
              {isStarting ? 'Creating your AI quiz…' : 'Generate Quiz & Play'}
            </button>
          </form>
        </GlassCard>
      </div>
    );
  }

  if (gameOver) {
    return (
      <div className="p-6 lg:p-8 max-w-3xl mx-auto">
        <GlassCard hover={false} className="text-center py-12">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-3xl font-display font-bold text-white mb-2">Game Over!</h2>
          <p className="text-5xl font-display font-bold text-gold-400 mb-4">{score.toLocaleString()} pts</p>
          <p className="text-gray-400 mb-2">You completed {totalQuestions} questions</p>
          <p className="text-sm text-indigo-400 mb-6">+{Math.floor(score / 20)} XP for this round</p>
          <div className="flex justify-center gap-3">
            <button onClick={resetGame} className="btn-primary">Play Again</button>
            <button onClick={onBack} className="px-6 py-3 rounded-xl border border-white/10 text-white hover:bg-white/5 transition-all">
              Back to Games
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6 transition-colors">
        ← Back to Games
      </button>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="px-4 py-2 rounded-xl bg-indigo-500/20 border border-indigo-500/30">
            <span className="text-xs text-gray-400">Score</span>
            <div className="text-lg font-bold text-indigo-400">{score}</div>
          </div>
          <div className="px-4 py-2 rounded-xl bg-gold-500/20 border border-gold-500/30">
            <span className="text-xs text-gray-400">Streak</span>
            <div className="text-lg font-bold text-gold-400 flex items-center gap-1">
              {streak} <Flame className="w-4 h-4" />
            </div>
          </div>
        </div>
        <div className={`w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold border-2 ${
          timeLeft <= 5 ? 'border-rose-500 text-rose-400 animate-pulse' : 'border-white/20 text-white'
        }`}>
          {timeLeft}
        </div>
      </div>

      <div className="h-1.5 bg-white/5 rounded-full mb-6 overflow-hidden">
        <motion.div
          animate={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
          className="h-full bg-gradient-to-r from-indigo-500 to-gold-500 rounded-full"
        />
      </div>

      <GlassCard hover={false}>
        <div className="text-xs text-gray-500 mb-2">Question {questionNumber} of {totalQuestions}</div>
        <h2 className="text-xl font-semibold text-white mb-6">{question.text}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {question.options.map((option, index) => {
            let style = 'border-white/10 text-gray-300 hover:border-indigo-500/30 hover:bg-white/5';
            if (answerFeedback && index === answerFeedback.correctAnswerIndex) {
              style = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400';
            } else if (answerFeedback && index === selectedAnswer && !answerFeedback.correct) {
              style = 'border-rose-500/50 bg-rose-500/10 text-rose-400';
            } else if (index === selectedAnswer) {
              style = 'border-indigo-500/50 bg-indigo-500/10 text-indigo-300';
            }

            return (
              <motion.button
                key={`${question.number}-${index}`}
                whileHover={selectedAnswer === null && !isSubmitting ? { scale: 1.02 } : undefined}
                whileTap={selectedAnswer === null && !isSubmitting ? { scale: 0.98 } : undefined}
                onClick={() => {
                  if (selectedAnswer === null && !isSubmitting) {
                    setSelectedAnswer(index);
                    void submitAnswer(index);
                  }
                }}
                disabled={selectedAnswer !== null || isSubmitting}
                className={`p-4 rounded-xl border text-left text-sm font-medium transition-all disabled:cursor-default ${style}`}
              >
                {option}
              </motion.button>
            );
          })}
        </div>
        {answerFeedback && (
          <div className={`mt-4 rounded-xl p-4 text-sm ${
            answerFeedback.correct ? 'bg-emerald-500/10 text-emerald-300' : 'bg-amber-500/10 text-amber-200'
          }`}>
            <p className="font-semibold mb-1">
              {selectedAnswer === null ? 'Time is up.' : answerFeedback.correct ? 'Correct!' : 'Not quite.'}
            </p>
            <p>{answerFeedback.explanation}</p>
          </div>
        )}
        {error && (
          <div role="alert" className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-rose-500/10 p-4 text-sm text-rose-300">
            <span>{error}</span>
            <button onClick={onBack} className="shrink-0 underline">Exit game</button>
          </div>
        )}
        {isSubmitting && !answerFeedback && (
          <p className="mt-4 text-center text-xs text-gray-400">Checking answer…</p>
        )}
        {streak >= 3 && selectedAnswer === null && (
          <div className="mt-4 text-center text-xs text-gold-400 flex items-center justify-center gap-1">
            <Flame className="w-3.5 h-3.5" /> 2x Streak Bonus Active!
          </div>
        )}
      </GlassCard>
    </div>
  );
}

export default function GamesPage() {
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [assignmentId, setAssignmentId] = useState<string>();
  const [activeTab, setActiveTab] = useState<'games' | 'leaderboard' | 'badges'>('games');
  const [leaderboard, setLeaderboard] = useState<LeaderboardPlayer[]>([]);
  const [playerStats, setPlayerStats] = useState<PlayerStats>({
    xp: 0,
    rank: null,
    gamesPlayed: 0,
    accuracy: 0,
    bestStreak: 0,
  });
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState('');

  useEffect(() => {
    const requestedAssignmentId = new URLSearchParams(window.location.search).get('assignmentId');
    if (requestedAssignmentId) {
      setAssignmentId(requestedAssignmentId);
      setActiveGame('quiz-blitz');
    }
  }, []);

  const leaveGame = () => {
    setActiveGame(null);
    if (assignmentId) {
      setAssignmentId(undefined);
      window.history.replaceState(null, '', '/games');
    }
  };

  useEffect(() => {
    if (activeTab !== 'leaderboard') return;
    let cancelled = false;
    setLeaderboardLoading(true);
    setLeaderboardError('');

    fetch('/api/games/leaderboard')
      .then(async (response) => {
        const data = (await response.json()) as {
          error?: string;
          leaderboard?: LeaderboardPlayer[];
          stats?: PlayerStats;
        };
        if (!response.ok || !data.leaderboard || !data.stats) {
          throw new Error(data.error || 'Unable to load the XP leaderboard.');
        }
        return data;
      })
      .then((data) => {
        if (cancelled) return;
        setLeaderboard(data.leaderboard || []);
        setPlayerStats(data.stats as PlayerStats);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLeaderboardError(error instanceof Error ? error.message : 'Unable to load the XP leaderboard.');
        }
      })
      .finally(() => {
        if (!cancelled) setLeaderboardLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  if (activeGame === 'quiz-blitz') {
    return (
      <QuizBlitzGame
        key={assignmentId || 'solo'}
        assignmentId={assignmentId}
        onBack={leaveGame}
      />
    );
  }

  if (activeGame) {
    return (
      <div className="p-6 lg:p-8 max-w-3xl mx-auto">
        <button onClick={() => setActiveGame(null)} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6 transition-colors">
          ← Back to Games
        </button>
        <GlassCard hover={false} className="text-center py-16">
          <div className="text-6xl mb-4">🎮</div>
          <h2 className="text-2xl font-display font-bold text-white mb-2">
            {games.find(g => g.id === activeGame)?.name}
          </h2>
          <p className="text-gray-400 mb-6">
            This game is coming soon! Check back later for the full experience.
          </p>
          <button onClick={() => setActiveGame(null)} className="btn-primary">
            Back to Game Hub
          </button>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-3xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <Gamepad2 className="w-8 h-8 text-rose-400" />
          Educational Game Zone
        </h1>
        <p className="text-gray-400">Learn through play — earn XP, climb leaderboards, and unlock badges!</p>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {[
          { key: 'games' as const, label: 'Games', icon: Gamepad2 },
          { key: 'leaderboard' as const, label: 'Leaderboard', icon: Trophy },
          { key: 'badges' as const, label: 'Badges', icon: Medal },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === tab.key
                ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                : 'border border-white/10 text-gray-400 hover:text-white'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Games Grid */}
      {activeTab === 'games' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {games.map((game, i) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4, scale: 1.02 }}
              onClick={() => setActiveGame(game.id)}
              className="glass-card cursor-pointer group"
            >
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${game.color} flex items-center justify-center mb-4 text-white group-hover:scale-110 transition-transform`}>
                {game.icon}
              </div>
              <h3 className="text-base font-semibold text-white mb-1">{game.name}</h3>
              <p className="text-xs text-gray-400 mb-3 leading-relaxed">{game.description}</p>
              <div className="text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-gold-400" />
                  {game.id === 'quiz-blitz' ? 'Earn XP based on your score' : 'Coming soon'}
                </span>
              </div>
              <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
                <span className="text-xs text-gray-500">{game.category}</span>
                <span className="text-xs text-indigo-400 flex items-center gap-1 group-hover:gap-2 transition-all">
                  Play <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Leaderboard */}
      {activeTab === 'leaderboard' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <GlassCard hover={false}>
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-gold-400" />
                All-time XP Leaderboard
              </h3>
              <p className="text-xs text-gray-500 mb-4">Ranked by XP from completed Quiz Blitz rounds.</p>
              {leaderboardLoading && <p className="py-8 text-center text-sm text-gray-400">Loading leaderboard…</p>}
              {leaderboardError && <p role="alert" className="py-4 text-sm text-rose-400">{leaderboardError}</p>}
              {!leaderboardLoading && !leaderboardError && leaderboard.length === 0 && (
                <p className="py-8 text-center text-sm text-gray-400">
                  No scores yet. Complete a Quiz Blitz round to appear on the leaderboard.
                </p>
              )}
              {!leaderboardLoading && !leaderboardError && leaderboard.length > 0 && (
                <div className="space-y-2">
                  {leaderboard.map((player, i) => (
                  <motion.div
                    key={player.rank}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={`flex items-center gap-4 p-3 rounded-xl transition-colors ${
                      player.rank <= 3 ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                      player.rank === 1 ? 'bg-gold-500/20 text-gold-400' :
                      player.rank === 2 ? 'bg-gray-400/20 text-gray-300' :
                      player.rank === 3 ? 'bg-amber-700/20 text-amber-600' :
                      'bg-white/5 text-gray-500'
                    }`}>
                      {player.rank <= 3 ? (
                        player.rank === 1 ? <Crown className="w-4 h-4" /> : `#${player.rank}`
                      ) : `#${player.rank}`}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-white">{player.name}</div>
                      <div className="text-xs text-gray-500">
                        {player.gamesPlayed} {player.gamesPlayed === 1 ? 'game' : 'games'} · best streak {player.bestStreak}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-indigo-400">{player.xp.toLocaleString()}</div>
                      <div className="text-xs text-gray-500">XP</div>
                    </div>
                  </motion.div>
                  ))}
                </div>
              )}
            </GlassCard>
          </div>

          <GlassCard hover={false} accentColor="gold">
            <h3 className="text-lg font-semibold text-white mb-4">Your Stats</h3>
            <div className="space-y-4">
              <div className="text-center py-4">
                <div className="text-4xl mb-2">🎯</div>
                <div className="text-2xl font-bold text-gold-400">{playerStats.xp.toLocaleString()} XP</div>
                <div className="text-sm text-gray-400">
                  {playerStats.rank ? `Rank #${playerStats.rank}` : 'Unranked'}
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Games Played', value: playerStats.gamesPlayed.toString() },
                  { label: 'Accuracy', value: `${playerStats.accuracy}%` },
                  { label: 'Best Streak', value: playerStats.bestStreak.toString() },
                ].map((stat) => (
                  <div key={stat.label} className="flex justify-between text-sm">
                    <span className="text-gray-400">{stat.label}</span>
                    <span className="font-semibold text-white">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Badges */}
      {activeTab === 'badges' && (
        <GlassCard hover={false} className="text-center py-12">
          <div className="text-5xl mb-4">🏅</div>
          <h3 className="text-lg font-semibold text-white mb-2">No badges earned yet</h3>
          <p className="text-sm text-gray-400">Badges will appear here when achievement tracking is available.</p>
        </GlassCard>
      )}
    </div>
  );
}
