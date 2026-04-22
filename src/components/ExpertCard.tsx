'use client';

import { useEffect, useState } from 'react';

interface ExpertCardProps {
  name: string;
  emoji: string;
  status: 'analyzing' | 'done' | 'waiting';
  delay?: number;
}

export default function ExpertCard({ name, emoji, status, delay = 0 }: ExpertCardProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  if (!visible) return <div className="h-20" />;

  return (
    <div
      className={`
        glass rounded-xl p-4 flex items-center gap-3 transition-all duration-300
        ${status === 'analyzing' ? 'pulse-orange border-orange-500' : ''}
        ${status === 'done' ? 'success-border' : 'opacity-40'}
      `}
    >
      <span className="text-2xl">{emoji}</span>
      <div className="flex-1">
        <div className="text-sm font-medium text-white">{name}</div>
        <div className="text-xs text-gray-400">
          {status === 'analyzing' && (
            <span className="flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 bg-orange-400 rounded-full animate-pulse" />
              分析中...
            </span>
          )}
          {status === 'done' && (
            <span className="flex items-center gap-1">
              <span className="text-green-400">✓</span>
              已完成
            </span>
          )}
          {status === 'waiting' && '等待中...'}
        </div>
      </div>
    </div>
  );
}
