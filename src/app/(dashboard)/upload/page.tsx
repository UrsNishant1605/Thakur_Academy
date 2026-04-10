'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import GlassCard from '@/components/GlassCard';
import {
  Upload,
  Video,
  FileVideo,
  X,
  CheckCircle,
  Loader2,
  Cloud,
  FolderOpen,
  Tag,
} from 'lucide-react';

interface UploadFile {
  id: string;
  name: string;
  size: number;
  progress: number;
  status: 'uploading' | 'processing' | 'complete' | 'error';
  thumbnail?: string;
}

export default function UploadPage() {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [metadata, setMetadata] = useState({
    title: '',
    subject: 'Mathematics',
    class: 10,
    chapter: '',
    description: '',
  });

  const subjects = ['Mathematics', 'Science', 'Physics', 'Chemistry', 'Biology', 'English', 'Social Science', 'Hindi'];
  const classes = [6, 7, 8, 9, 10, 11, 12];

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles: UploadFile[] = acceptedFiles.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      progress: 0,
      status: 'uploading' as const,
    }));

    setFiles((prev) => [...prev, ...newFiles]);

    // Simulate upload progress
    newFiles.forEach((file) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15 + 5;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          setFiles((prev) =>
            prev.map((f) => f.id === file.id ? { ...f, progress: 100, status: 'processing' } : f)
          );
          // Simulate processing
          setTimeout(() => {
            setFiles((prev) =>
              prev.map((f) => f.id === file.id ? { ...f, status: 'complete' } : f)
            );
          }, 2000);
        } else {
          setFiles((prev) =>
            prev.map((f) => f.id === file.id ? { ...f, progress } : f)
          );
        }
      }, 300);
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'video/*': ['.mp4', '.mkv', '.avi', '.mov', '.webm'] },
    maxSize: 500 * 1024 * 1024, // 500MB
  });

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-3xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <Upload className="w-8 h-8 text-emerald-400" />
          Upload Video Lectures
        </h1>
        <p className="text-gray-400">Upload and manage video content for your students</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upload Zone */}
        <div className="space-y-4">
          <GlassCard hover={false}>
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Cloud className="w-5 h-5 text-indigo-400" />
              Upload Video
            </h3>

            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                isDragActive
                  ? 'border-indigo-500 bg-indigo-500/10'
                  : 'border-white/10 hover:border-indigo-500/30 hover:bg-white/[0.02]'
              }`}
            >
              <input {...getInputProps()} />
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-4">
                <FileVideo className="w-8 h-8 text-indigo-400" />
              </div>
              {isDragActive ? (
                <p className="text-indigo-400 font-medium">Drop the video here...</p>
              ) : (
                <>
                  <p className="text-white font-medium mb-1">Drag & drop video files here</p>
                  <p className="text-sm text-gray-400">or click to browse files</p>
                  <p className="text-xs text-gray-500 mt-2">MP4, MKV, AVI, MOV, WEBM • Max 500MB</p>
                </>
              )}
            </div>
          </GlassCard>

          {/* File List */}
          {files.length > 0 && (
            <GlassCard hover={false}>
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-indigo-400" />
                Upload Queue ({files.length})
              </h3>
              <div className="space-y-3">
                {files.map((file) => (
                  <motion.div
                    key={file.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5"
                  >
                    <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                      <Video className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-white truncate">{file.name}</div>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-gray-500">{formatSize(file.size)}</span>
                        <span className={`text-xs flex items-center gap-1 ${
                          file.status === 'complete' ? 'text-emerald-400' :
                          file.status === 'processing' ? 'text-gold-400' :
                          file.status === 'error' ? 'text-rose-400' :
                          'text-indigo-400'
                        }`}>
                          {file.status === 'uploading' && <><Loader2 className="w-3 h-3 animate-spin" /> {Math.round(file.progress)}%</>}
                          {file.status === 'processing' && <><Loader2 className="w-3 h-3 animate-spin" /> Processing...</>}
                          {file.status === 'complete' && <><CheckCircle className="w-3 h-3" /> Complete</>}
                          {file.status === 'error' && 'Failed'}
                        </span>
                      </div>
                      {file.status === 'uploading' && (
                        <div className="h-1 bg-white/5 rounded-full mt-2 overflow-hidden">
                          <motion.div
                            animate={{ width: `${file.progress}%` }}
                            className="h-full bg-indigo-500 rounded-full"
                          />
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => removeFile(file.id)}
                      className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </div>
            </GlassCard>
          )}
        </div>

        {/* Metadata Form */}
        <GlassCard hover={false}>
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Tag className="w-5 h-5 text-gold-400" />
            Video Details
          </h3>

          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Video Title</label>
              <input
                value={metadata.title}
                onChange={(e) => setMetadata({ ...metadata, title: e.target.value })}
                placeholder="e.g., Quadratic Equations — Complete Chapter"
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Class</label>
                <select
                  value={metadata.class}
                  onChange={(e) => setMetadata({ ...metadata, class: parseInt(e.target.value) })}
                  className="input-field"
                >
                  {classes.map((c) => (
                    <option key={c} value={c} className="bg-navy-900">Class {c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Subject</label>
                <select
                  value={metadata.subject}
                  onChange={(e) => setMetadata({ ...metadata, subject: e.target.value })}
                  className="input-field"
                >
                  {subjects.map((s) => (
                    <option key={s} value={s} className="bg-navy-900">{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Chapter</label>
              <input
                value={metadata.chapter}
                onChange={(e) => setMetadata({ ...metadata, chapter: e.target.value })}
                placeholder="e.g., Chapter 4 — Quadratic Equations"
                className="input-field"
              />
            </div>

            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Description</label>
              <textarea
                value={metadata.description}
                onChange={(e) => setMetadata({ ...metadata, description: e.target.value })}
                placeholder="Brief description of the video content..."
                rows={4}
                className="input-field resize-none"
              />
            </div>

            <button className="btn-primary w-full flex items-center justify-center gap-2">
              <Upload className="w-4 h-4" />
              Publish Video
            </button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
