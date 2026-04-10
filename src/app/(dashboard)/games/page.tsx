'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import GlassCard from '@/components/GlassCard';
import {
  Gamepad2,
  Trophy,
  Zap,
  Star,
  Users,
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
  xpReward: number;
  players: number;
  bestScore: number;
  category: string;
}

const games: Game[] = [
  {
    id: 'quiz-blitz',
    name: 'Quiz Blitz',
    description: 'Timed MCQ challenge with streak bonuses. Answer fast, score high!',
    icon: <Zap className="w-7 h-7" />,
    color: 'from-indigo-500 to-purple-600',
    xpReward: 50,
    players: 1243,
    bestScore: 9800,
    category: 'General',
  },
  {
    id: 'math-maze',
    name: 'Math Maze',
    description: 'Solve equations to navigate through an ever-changing maze.',
    icon: <Target className="w-7 h-7" />,
    color: 'from-cyan-500 to-blue-600',
    xpReward: 75,
    players: 892,
    bestScore: 12500,
    category: 'Mathematics',
  },
  {
    id: 'spell-storm',
    name: 'Spell Storm',
    description: 'Vocabulary challenges — spell words correctly under time pressure.',
    icon: <Brain className="w-7 h-7" />,
    color: 'from-emerald-500 to-green-600',
    xpReward: 40,
    players: 756,
    bestScore: 7200,
    category: 'English',
  },
  {
    id: 'science-lab',
    name: 'Science Lab Sim',
    description: 'Interactive physics & chemistry simulations. Mix, measure, observe!',
    icon: <Beaker className="w-7 h-7" />,
    color: 'from-gold-500 to-amber-600',
    xpReward: 60,
    players: 1102,
    bestScore: 8900,
    category: 'Science',
  },
  {
    id: 'history-timeline',
    name: 'History Timeline',
    description: 'Drag and drop historical events into the correct chronological order.',
    icon: <History className="w-7 h-7" />,
    color: 'from-rose-500 to-pink-600',
    xpReward: 45,
    players: 634,
    bestScore: 6500,
    category: 'Social Science',
  },
  {
    id: 'formula-fighter',
    name: 'Formula Fighter',
    description: 'Flashcard battle — recall formulas faster than the clock!',
    icon: <Swords className="w-7 h-7" />,
    color: 'from-violet-500 to-indigo-600',
    xpReward: 55,
    players: 987,
    bestScore: 11000,
    category: 'Mathematics',
  },
  {
    id: 'crossword-challenge',
    name: 'Crossword Challenge',
    description: 'AI-generated subject crosswords. Test your knowledge creatively!',
    icon: <Grid3X3 className="w-7 h-7" />,
    color: 'from-teal-500 to-cyan-600',
    xpReward: 35,
    players: 543,
    bestScore: 5400,
    category: 'General',
  },
];

const leaderboard = [
  { rank: 1, name: 'Ananya K.', xp: 15200, avatar: '👸', streak: 21 },
  { rank: 2, name: 'Rohan S.', xp: 14800, avatar: '🧑‍💻', streak: 18 },
  { rank: 3, name: 'Priya M.', xp: 13900, avatar: '👩‍🔬', streak: 15 },
  { rank: 4, name: 'Arjun P.', xp: 12500, avatar: '🏏', streak: 12 },
  { rank: 5, name: 'Aarav S.', xp: 11200, avatar: '🎯', streak: 14 },
  { rank: 6, name: 'Diya R.', xp: 10800, avatar: '🌟', streak: 10 },
  { rank: 7, name: 'Karan V.', xp: 9500, avatar: '🎮', streak: 8 },
  { rank: 8, name: 'Meera J.', xp: 8900, avatar: '📚', streak: 7 },
];

const badges = [
  { name: 'First Win', icon: '🏆', description: 'Win your first game', earned: true },
  { name: 'Speed Demon', icon: '⚡', description: 'Complete 10 quizzes under 30s each', earned: true },
  { name: 'Streak Master', icon: '🔥', description: 'Maintain a 7-day streak', earned: true },
  { name: 'Math Genius', icon: '🧮', description: 'Score 100% in Math Maze', earned: false },
  { name: 'Science Pro', icon: '🔬', description: 'Complete all Science Lab sims', earned: false },
  { name: 'Word Wizard', icon: '📖', description: 'Spell 500 words correctly', earned: true },
  { name: 'History Buff', icon: '🏛️', description: 'Perfect score on Timeline', earned: false },
  { name: 'Grand Master', icon: '👑', description: 'Reach #1 on leaderboard', earned: false },
];

// Quiz Blitz Mini-Game
function QuizBlitzGame({ onBack }: { onBack: () => void }) {
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [gameOver, setGameOver] = useState(false);

  const questions = [
    { q: 'What is the value of π (pi) approximately?', options: ['3.14', '2.72', '1.62', '3.33'], answer: 0 },
    { q: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Saturn'], answer: 1 },
    { q: 'What is the chemical formula for water?', options: ['CO₂', 'NaCl', 'H₂O', 'O₂'], answer: 2 },
    { q: 'Who wrote "Romeo and Juliet"?', options: ['Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Mark Twain'], answer: 1 },
    { q: 'What is 15 × 17?', options: ['255', '245', '235', '265'], answer: 0 },
    { q: 'The mitochondria is the _____ of the cell.', options: ['Brain', 'Powerhouse', 'Shield', 'Foundation'], answer: 1 },
    { q: 'Which gas do plants absorb?', options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'], answer: 2 },
    { q: 'What is the square root of 144?', options: ['10', '11', '12', '13'], answer: 2 },
  ];

  useState(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameOver(true);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  });

  const handleAnswer = (idx: number) => {
    if (selectedAnswer !== null || gameOver) return;
    setSelectedAnswer(idx);

    const correct = idx === questions[currentQ].answer;
    if (correct) {
      const bonus = streak >= 3 ? 2 : 1;
      setScore((s) => s + 100 * bonus);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }

    setTimeout(() => {
      if (currentQ + 1 >= questions.length) {
        setGameOver(true);
      } else {
        setCurrentQ((c) => c + 1);
        setSelectedAnswer(null);
        setTimeLeft(15);
      }
    }, 800);
  };

  if (gameOver) {
    return (
      <div className="p-6 lg:p-8 max-w-3xl mx-auto">
        <GlassCard hover={false} className="text-center py-12">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-3xl font-display font-bold text-white mb-2">Game Over!</h2>
          <p className="text-5xl font-display font-bold text-gold-400 mb-4">{score.toLocaleString()} pts</p>
          <p className="text-gray-400 mb-2">You answered {currentQ + (selectedAnswer !== null ? 1 : 0)} / {questions.length} questions</p>
          <p className="text-sm text-indigo-400 mb-6">+{Math.floor(score / 20)} XP earned!</p>
          <div className="flex justify-center gap-3">
            <button onClick={() => { setCurrentQ(0); setScore(0); setStreak(0); setTimeLeft(15); setSelectedAnswer(null); setGameOver(false); }} className="btn-primary">
              Play Again
            </button>
            <button onClick={onBack} className="px-6 py-3 rounded-xl border border-white/10 text-white hover:bg-white/5 transition-all">
              Back to Games
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6 transition-colors">
        ← Back to Games
      </button>

      {/* Game HUD */}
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

      {/* Progress */}
      <div className="h-1.5 bg-white/5 rounded-full mb-6 overflow-hidden">
        <motion.div
          animate={{ width: `${((currentQ + 1) / questions.length) * 100}%` }}
          className="h-full bg-gradient-to-r from-indigo-500 to-gold-500 rounded-full"
        />
      </div>

      {/* Question */}
      <GlassCard hover={false}>
        <div className="text-xs text-gray-500 mb-2">Question {currentQ + 1} of {questions.length}</div>
        <h2 className="text-xl font-semibold text-white mb-6">{questions[currentQ].q}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {questions[currentQ].options.map((opt, idx) => {
            let style = 'border-white/10 text-gray-300 hover:border-indigo-500/30 hover:bg-white/5';
            if (selectedAnswer !== null) {
              if (idx === questions[currentQ].answer) {
                style = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400';
              } else if (idx === selectedAnswer && idx !== questions[currentQ].answer) {
                style = 'border-rose-500/50 bg-rose-500/10 text-rose-400';
              }
            }
            return (
              <motion.button
                key={idx}
                whileHover={selectedAnswer === null ? { scale: 1.02 } : undefined}
                whileTap={selectedAnswer === null ? { scale: 0.98 } : undefined}
                onClick={() => handleAnswer(idx)}
                className={`p-4 rounded-xl border text-left text-sm font-medium transition-all ${style}`}
              >
                {opt}
              </motion.button>
            );
          })}
        </div>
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
  const [activeTab, setActiveTab] = useState<'games' | 'leaderboard' | 'badges'>('games');

  if (activeGame === 'quiz-blitz') {
    return <QuizBlitzGame onBack={() => setActiveGame(null)} />;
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
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-gold-400" /> +{game.xpReward} XP
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" /> {game.players.toLocaleString()}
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
                Weekly Leaderboard
              </h3>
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
                    <span className="text-lg">{player.avatar}</span>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-white">{player.name}</div>
                      <div className="text-xs text-gray-500">{player.streak} day streak</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-indigo-400">{player.xp.toLocaleString()}</div>
                      <div className="text-xs text-gray-500">XP</div>
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-white/5 text-center">
                <span className="text-xs text-gray-500">Resets every Monday at 12:00 AM IST</span>
              </div>
            </GlassCard>
          </div>

          <GlassCard hover={false} accentColor="gold">
            <h3 className="text-lg font-semibold text-white mb-4">Your Stats</h3>
            <div className="space-y-4">
              <div className="text-center py-4">
                <div className="text-4xl mb-2">🎯</div>
                <div className="text-2xl font-bold text-gold-400">2,450 XP</div>
                <div className="text-sm text-gray-400">Rank #5</div>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Games Played', value: '47' },
                  { label: 'Win Rate', value: '72%' },
                  { label: 'Best Streak', value: '14 days' },
                  { label: 'Badges Earned', value: '4/8' },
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
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {badges.map((badge, i) => (
            <motion.div
              key={badge.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className={`glass-card text-center ${!badge.earned ? 'opacity-50' : ''}`}
            >
              <div className="text-4xl mb-3">{badge.icon}</div>
              <h4 className="text-sm font-semibold text-white mb-1">{badge.name}</h4>
              <p className="text-xs text-gray-400 mb-3">{badge.description}</p>
              <span className={`text-xs px-3 py-1 rounded-full ${
                badge.earned
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-white/5 text-gray-500 border border-white/10'
              }`}>
                {badge.earned ? '✓ Earned' : 'Locked'}
              </span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
