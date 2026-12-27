'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

interface StatCounterProps {
  label: string;
  value: number | null;
  suffix?: string;
  prefix?: string;
  icon: React.ReactNode;
  color?: string;
  duration?: number;
}

export default function StatCounter({
  label,
  value,
  suffix = '',
  prefix = '',
  icon,
  color = 'text-indigo-400',
  duration = 2,
}: StatCounterProps) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    if (value === null) return;

    let startTime: number;
    let animFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);

      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * value));

      if (progress < 1) {
        animFrame = requestAnimationFrame(animate);
      }
    };

    animFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrame);
  }, [isInView, value, duration]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={isInView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.5 }}
      className="glass-card text-center group"
    >
      <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/5 mb-3 ${color} group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <div className={`text-3xl font-bold font-display ${color}`}>
        {value === null ? '—' : `${prefix}${count.toLocaleString()}${suffix}`}
      </div>
      <div className="text-sm text-gray-400 mt-1">{label}</div>
    </motion.div>
  );
}
