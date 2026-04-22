'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizStore } from '@/lib/store/useQuizStore';
import RadarChart from '@/components/RadarChart';
import SkeletonLoader from '@/components/SkeletonLoader';
import confetti from 'canvas-confetti';

export default function FreeReportPage() {
  const router = useRouter();
  const { freeScores, hasFreeReport } = useQuizStore();
  const [insight, setInsight] = useState<string>('');
  const [impact, setImpact] = useState<string>('');
  const [actions, setActions] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const scores = freeScores || { D1: 0, D2: 0, D3: 0, D4: 0 };
  const total = Math.round(scores.D1 * 0.25 + scores.D2 * 0.30 + scores.D3 * 0.35 + scores.D4 * 0.10);

  // 段位
  const getSegment = () => {
    if (total <= 30) return { name: '数据沉睡者', color: 'text-gray-400', desc: '数据价值尚未被唤醒' };
    if (total <= 50) return { name: '数据探索者', color: 'text-blue-400', desc: '已开始尝试用数据' };
    if (total <= 70) return { name: '数据觉醒者', color: 'text-yellow-400', desc: '基础已建立，正向深度应用迈进' };
    if (total <= 85) return { name: '数据驱动者', color: 'text-orange-400', desc: '数据融入日常决策' };
    return { name: '数据领跑者', color: 'text-green-400', desc: '行业领先，已实现数据资产化' };
  };

  const segment = getSegment();

  // 获取AI洞察
  useEffect(() => {
    const fetchAI = async () => {
      const profile = useQuizStore.getState().profile;
      const answers = useQuizStore.getState().answers;
      const q12Ans = (answers.find(a => a.questionId === 12)?.answer as string[]) || [];
      const blockerMap: Record<string, string> = { D1: '数据资产丰度', D2: '数据质量情况', D3: '数据应用深度', D4: '目标行动意愿' };
      const minKey = Object.entries(scores).sort((a, b) => a[1] - b[1])[0][0] as keyof typeof scores;
      const blocker = blockerMap[minKey] || '数据资产丰度';

      try {
        const [insightRes, impactRes, actionsRes] = await Promise.allSettled([
          fetch('/api/ai/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              moduleType: 'insight',
              stage: 'free',
              userData: {
                industry: profile.industry || '零售',
                scale: profile.scale || '50人以下',
                role: profile.role || '企业决策者',
                scores,
                blocker,
                goals: q12Ans,
                painPoints: [],
              },
            }),
          }),
          fetch('/api/ai/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              moduleType: 'impact',
              stage: 'free',
              userData: {
                industry: profile.industry || '零售',
                scale: profile.scale || '50人以下',
                role: profile.role || '企业决策者',
                scores,
                blocker,
                goals: q12Ans,
                painPoints: [],
              },
            }),
          }),
          fetch('/api/ai/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              moduleType: 'actions',
              stage: 'free',
              userData: {
                industry: profile.industry || '零售',
                scale: profile.scale || '50人以下',
                role: profile.role || '企业决策者',
                scores,
                blocker,
                goals: q12Ans,
                painPoints: [],
              },
            }),
          }),
        ]);

        if (insightRes.status === 'fulfilled') {
          const d = await insightRes.value.json();
          setInsight(d.content);
        }
        if (impactRes.status === 'fulfilled') {
          const d = await impactRes.value.json();
          setImpact(d.content);
        }
        if (actionsRes.status === 'fulfilled') {
          const d = await actionsRes.value.json();
          setActions(d.content);
        }
      } catch {
        // 降级文案已在API层处理
      }
      setLoading(false);
    };

    if (!hasFreeReport) {
      router.push('/quiz');
      return;
    }
    fetchAI();

    // 彩带
    setTimeout(() => {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }, 500);
  }, []);

  return (
    <div className="min-h-screen pb-32">
      {/* 顶部报告头 */}
      <div className="bg-gradient-to-b from-cyan-900/30 to-transparent py-8 px-4 text-center">
        <p className="text-sm text-gray-400 mb-2">您的数据价值综合得分</p>
        <div className="text-6xl font-bold text-cyan-400 tabular-nums mb-2">{total}</div>
        <div className={`text-lg font-semibold ${segment.color}`}>{segment.name}</div>
        <p className="text-sm text-gray-400 mt-1">{segment.desc}</p>
      </div>

      <div className="max-w-xl mx-auto px-4 space-y-6">
        {/* 雷达图 */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">四维能力雷达图</h3>
          <RadarChart scores={scores} stage="free" />
        </div>

        {/* 核心洞察 */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <span>💡</span> AI核心洞察
          </h3>
          {loading ? (
            <SkeletonLoader />
          ) : (
            <p className="text-gray-300 leading-relaxed">{insight}</p>
          )}
        </div>

        {/* 行动建议 */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <span>🎯</span> 三步行动建议
          </h3>
          {loading ? (
            <SkeletonLoader lines={4} />
          ) : (
            <div className="space-y-2 text-gray-300">
              {actions.split('\n').filter(Boolean).map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          )}
        </div>

        {/* 付费引导 */}
        <div className="fixed bottom-0 left-0 right-0 glass border-t border-white/10 p-4">
          <div className="max-w-xl mx-auto space-y-3">
            <button
              onClick={() => router.push('/login')}
              className="btn-primary w-full text-center"
            >
              解锁完整报告 · 深度分析 · 19.9元
            </button>
            <p className="text-center text-xs text-gray-500">
              续答18题，获取9位专家深度报告 + 可执行行动方案
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
