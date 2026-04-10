'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import GlassCard from '@/components/GlassCard';
import {
  Video,
  Play,
  Clock,
  Search,
  Star,
  Eye,
  SkipBack,
  SkipForward,
  Bookmark,
  CheckCircle2,
} from 'lucide-react';

interface VideoItem {
  id: string;
  title: string;
  subject: string;
  chapter: string;
  class: number;
  duration: string;
  views: number;
  thumbnail: string;
  teacher: string;
  progress: number;
  rating: number;
}

const mockVideos: VideoItem[] = [
  {
    id: '1', title: 'Quadratic Equations — Complete Chapter', subject: 'Mathematics', chapter: 'Chapter 4',
    class: 10, duration: '45:20', views: 2341, thumbnail: '🔢', teacher: 'Dr. Priya Mehta', progress: 75, rating: 4.8,
  },
  {
    id: '2', title: 'Photosynthesis — Process & Diagram', subject: 'Science', chapter: 'Chapter 6',
    class: 10, duration: '32:15', views: 1856, thumbnail: '🌿', teacher: 'Prof. Suresh Rao', progress: 0, rating: 4.9,
  },
  {
    id: '3', title: 'Newton\'s Laws of Motion', subject: 'Physics', chapter: 'Chapter 9',
    class: 10, duration: '38:45', views: 3102, thumbnail: '🚀', teacher: 'Dr. Priya Mehta', progress: 100, rating: 4.7,
  },
  {
    id: '4', title: 'The French Revolution — Detailed', subject: 'Social Science', chapter: 'Chapter 1',
    class: 10, duration: '42:10', views: 1432, thumbnail: '🏛️', teacher: 'Mrs. Anita Singh', progress: 30, rating: 4.6,
  },
  {
    id: '5', title: 'Trigonometry — Basics & Identities', subject: 'Mathematics', chapter: 'Chapter 8',
    class: 10, duration: '50:00', views: 2890, thumbnail: '📐', teacher: 'Dr. Priya Mehta', progress: 0, rating: 4.9,
  },
  {
    id: '6', title: 'Chemical Reactions & Equations', subject: 'Chemistry', chapter: 'Chapter 1',
    class: 10, duration: '35:30', views: 2100, thumbnail: '⚗️', teacher: 'Dr. Patel', progress: 45, rating: 4.5,
  },
  {
    id: '7', title: 'Periodic Classification of Elements', subject: 'Chemistry', chapter: 'Chapter 5',
    class: 10, duration: '40:15', views: 1780, thumbnail: '🧪', teacher: 'Dr. Patel', progress: 0, rating: 4.7,
  },
  {
    id: '8', title: 'Letter Writing & Comprehension', subject: 'English', chapter: 'Chapter 3',
    class: 10, duration: '28:45', views: 980, thumbnail: '✍️', teacher: 'Ms. Kavita', progress: 100, rating: 4.4,
  },
];

export default function VideoLibraryPage() {
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSubject, setFilterSubject] = useState('All');
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);

  const subjects = ['All', ...Array.from(new Set(mockVideos.map((v) => v.subject)))];

  const filtered = mockVideos.filter((v) => {
    const matchSearch = v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        v.chapter.toLowerCase().includes(searchQuery.toLowerCase());
    const matchSubject = filterSubject === 'All' || v.subject === filterSubject;
    return matchSearch && matchSubject;
  });

  if (selectedVideo) {
    return (
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        <button
          onClick={() => setSelectedVideo(null)}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6 transition-colors"
        >
          ← Back to Library
        </button>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Video Player */}
          <div className="lg:col-span-2">
            <GlassCard hover={false} className="!p-0 overflow-hidden">
              {/* Mock Video Player */}
              <div className="aspect-video bg-gradient-to-br from-navy-900 to-navy-950 flex items-center justify-center relative group">
                <div className="text-8xl mb-4">{selectedVideo.thumbnail}</div>
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="w-16 h-16 rounded-full bg-indigo-500/80 flex items-center justify-center hover:bg-indigo-500 transition-colors">
                    <Play className="w-7 h-7 text-white ml-1" />
                  </button>
                </div>

                {/* Progress bar */}
                <div className="absolute bottom-0 left-0 right-0">
                  <div className="h-1 bg-white/10">
                    <div
                      className="h-full bg-indigo-500 transition-all"
                      style={{ width: `${selectedVideo.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="px-4 py-3 flex items-center justify-between border-t border-white/5">
                <div className="flex items-center gap-3">
                  <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white">
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center">
                    <Play className="w-4 h-4 text-white ml-0.5" />
                  </button>
                  <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white">
                    <SkipForward className="w-4 h-4" />
                  </button>
                  <span className="text-xs text-gray-500">0:00 / {selectedVideo.duration}</span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Speed Control */}
                  <div className="relative">
                    <button
                      onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                      className="px-3 py-1.5 text-xs rounded-lg border border-white/10 text-gray-300 hover:text-white hover:border-white/20 transition-all"
                    >
                      {playbackSpeed}x
                    </button>
                    {showSpeedMenu && (
                      <div className="absolute bottom-full mb-2 right-0 bg-navy-900 border border-white/10 rounded-xl overflow-hidden shadow-2xl z-10">
                        {[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((speed) => (
                          <button
                            key={speed}
                            onClick={() => { setPlaybackSpeed(speed); setShowSpeedMenu(false); }}
                            className={`block w-full text-left px-4 py-2 text-xs transition-colors ${
                              playbackSpeed === speed ? 'bg-indigo-500/20 text-indigo-400' : 'text-gray-300 hover:bg-white/5'
                            }`}
                          >
                            {speed}x
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white">
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </GlassCard>

            {/* Video Info */}
            <GlassCard delay={0.1} hover={false} className="mt-4">
              <h2 className="text-xl font-semibold text-white mb-2">{selectedVideo.title}</h2>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                <span className="flex items-center gap-1"><Eye className="w-4 h-4" /> {selectedVideo.views.toLocaleString()} views</span>
                <span className="flex items-center gap-1"><Star className="w-4 h-4 text-gold-400" /> {selectedVideo.rating}</span>
                <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {selectedVideo.duration}</span>
                <span>{selectedVideo.teacher}</span>
              </div>
            </GlassCard>
          </div>

          {/* Chapter Markers */}
          <GlassCard hover={false} delay={0.2}>
            <h3 className="text-lg font-semibold text-white mb-4">Chapter Markers</h3>
            <div className="space-y-2">
              {[
                { time: '00:00', title: 'Introduction', done: true },
                { time: '05:30', title: 'Key Concepts', done: true },
                { time: '12:00', title: 'Formulas & Derivation', done: selectedVideo.progress > 25 },
                { time: '22:15', title: 'Solved Examples', done: selectedVideo.progress > 50 },
                { time: '35:00', title: 'Practice Problems', done: selectedVideo.progress > 75 },
                { time: '42:00', title: 'Summary & Tips', done: selectedVideo.progress === 100 },
              ].map((marker, i) => (
                <button
                  key={i}
                  className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-white/5 transition-colors text-left"
                >
                  <span className="text-xs text-indigo-400 font-mono w-10">{marker.time}</span>
                  <span className={`text-sm flex-1 ${marker.done ? 'text-gray-300' : 'text-gray-500'}`}>
                    {marker.title}
                  </span>
                  {marker.done && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                </button>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-3xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <Video className="w-8 h-8 text-cyan-400" />
          Video Library
        </h1>
        <p className="text-gray-400">Browse video lessons by subject and chapter</p>
      </motion.div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search videos..."
            className="input-field pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {subjects.map((s) => (
            <button
              key={s}
              onClick={() => setFilterSubject(s)}
              className={`px-4 py-2 rounded-xl text-sm transition-all ${
                filterSubject === s
                  ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                  : 'border border-white/10 text-gray-400 hover:text-white hover:border-white/20'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Video Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((video, i) => (
          <motion.div
            key={video.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ y: -4 }}
            onClick={() => setSelectedVideo(video)}
            className="glass-card !p-0 cursor-pointer group"
          >
            {/* Thumbnail */}
            <div className="aspect-video bg-gradient-to-br from-navy-800 to-navy-900 flex items-center justify-center relative overflow-hidden rounded-t-2xl">
              <span className="text-5xl">{video.thumbnail}</span>
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-indigo-500/80 flex items-center justify-center">
                  <Play className="w-5 h-5 text-white ml-0.5" />
                </div>
              </div>
              <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/70 text-xs text-white">
                {video.duration}
              </div>
              {video.progress > 0 && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
                  <div className="h-full bg-indigo-500" style={{ width: `${video.progress}%` }} />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="p-4">
              <h3 className="text-sm font-semibold text-white mb-1 line-clamp-2">{video.title}</h3>
              <p className="text-xs text-gray-500 mb-2">{video.teacher}</p>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span className="px-2 py-0.5 rounded-md bg-white/5">{video.subject}</span>
                <span className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-gold-400" />
                  {video.rating}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
