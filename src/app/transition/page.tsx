'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ExpertCard from '@/components/ExpertCard';
import Link from 'next/link';

const FREE_EXPERTS = [
  { name: '数据资产评估专家', emoji: '📊' },
  { name: '数据质量诊断专家', emoji: '🔍' },
  { name: '数据应用洞察专家', emoji: '🚀' },
  { name: '目标规划专家', emoji: '🎯' },
  { name: '综合评估专家', emoji: '🧭' },
];

const FULL_EXPERTS = [
  { name: '数据资产评估专家', emoji: '📊' },
  { name: '数据质量诊断专家', emoji: '🔍' },
  { name: '数据应用洞察专家', emoji: '🚀' },
  { name: '目标规划专家', emoji: '🎯' },
  { name: '综合评估专家', emoji: '🧭' },
  { name: '安全合规专家', emoji: '🔒' },
  { name: '政策解读专家', emoji: '📋' },
  { name: '行业对标专家', emoji: '📈' },
  { name: '战略规划专家', emoji: '🧭' },
];

const TASKS = [
  '正在分析您的数据资产分布...',
  '正在诊断数据质量问题根源...',
  '正在评估数据应用深度...',
  '正在规划您的行动路线...',
  '正在整合综合评估报告...',
];

export default function TransitionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const stage = searchParams.get('stage') as 'free' | 'full';
  const [progress, setProgress] = useState(0);
  const [taskIndex, setTaskIndex] = useState(0);
  const experts = stage === 'free' ? FREE_EXPERTS : FULL_EXPERTS;

  useEffect(() => {
    // 进度动画
    const progressInterval = setInterval(() => {
      setProgress((p) => {
        if (p >= 95) {
          clearInterval(progressInterval);
          return 95;
        }
        return p + 2;
      });
    }, 50);

    // 任务文案轮换
    const taskInterval = setInterval(() => {
      setTaskIndex((i) => (i + 1) % TASKS.length);
    }, 2000);

    // 跳转
    const timer = setTimeout(() => {
      if (stage === 'free') {
        router.push('/report/free');
      } else {
        router.push('/report/full');
      }
    }, 3000);

    return () => {
      clearInterval(progressInterval);
      clearInterval(taskInterval);
      clearTimeout(timer);
    };
  }, [stage, router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6">
      {/* 标题 */}
      <h1 className="text-2xl font-bold text-white mb-2">AI专家组正在为您会诊</h1>
      <p className="text-gray-400 mb-8">请稍候，正在分析您的数据...</p>

      {/* 专家卡片网格 */}
      <div className="w-full max-w-lg grid grid-cols-3 gap-3 mb-8">
        {experts.map((expert, i) => (
          <ExpertCard
            key={expert.name}
            name={expert.name}
            emoji={expert.emoji}
            status={progress >= (i + 1) * (95 / experts.length) ? 'done' : 'analyzing'}
            delay={i * 300}
          />
        ))}
      </div>

      {/* 当前任务 */}
      <div className="glass rounded-xl px-6 py-3 mb-6 max-w-sm w-full">
        <p className="text-sm text-gray-300 text-center">
          {TASKS[taskIndex]}
        </p>
      </div>

      {/* 进度条 */}
      <div className="w-full max-w-sm">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>分析进度</span>
          <span>{progress}%</span>
        </div>
        <div className="progress-bar h-2 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-cyan-300 transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
