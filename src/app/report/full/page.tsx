'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizStore } from '@/lib/store/useQuizStore';
import { calcFullScores, calcFullTotalScore, getSegment, FULL_DIMENSION_NAMES, type FullScores } from '@/lib/engine/scoringEngine';
import RadarChart from '@/components/RadarChart';
import SkeletonLoader from '@/components/SkeletonLoader';

interface InsightModule {
  id: string;
  title: string;
  emoji: string;
  content: string;
}

interface LeadForm {
  name: string;
  phone: string;
  company: string;
  position: string;
  needs: string[];
  pains: string[];
}

const NEED_OPTIONS = [
  '了解数据资产入表路径',
  '建立数据质量治理体系',
  '提升数据驱动决策能力',
  '寻找数据变现商业模式',
  '解决数据孤岛问题',
];

const PAIN_OPTIONS = [
  '数据质量差，口径不统一',
  '数据取用效率低，等待时间长',
  '缺乏数据分析人才',
  '数据安全合规风险',
  '不知道如何衡量ROI',
  '数据价值难以量化',
];

const POSITION_OPTIONS = [
  '企业决策者（CEO/CFO/COO）',
  '业务负责人',
  '数据负责人（CDO/CTO）',
  'IT负责人',
  '业务骨干/分析师',
  '其他',
];

const EXPERT_TITLES = [
  { id: 'asset', emoji: '📊', title: '数据资产评估专家' },
  { id: 'quality', emoji: '🔍', title: '数据质量诊断专家' },
  { id: 'application', emoji: '🚀', title: '数据应用洞察专家' },
  { id: 'planning', emoji: '🎯', title: '目标规划专家' },
  { id: 'comprehensive', emoji: '🧭', title: '综合评估专家' },
  { id: 'security', emoji: '🔒', title: '安全合规专家' },
  { id: 'policy', emoji: '📋', title: '政策解读专家' },
  { id: 'benchmark', emoji: '📈', title: '行业对标专家' },
  { id: 'strategy', emoji: '🎪', title: '战略规划专家' },
];

export default function FullReportPage() {
  const router = useRouter();
  const { freeScores, answers, profile } = useQuizStore();
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState<InsightModule[]>([]);
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [leadForm, setLeadForm] = useState<LeadForm>({
    name: '',
    phone: '',
    company: '',
    position: '',
    needs: [],
    pains: [],
  });

  // 计算完整得分
  const fullScores: FullScores = useMemo(() => {
    if (!freeScores) {
      return { D1: 0, D2: 0, D3: 0, D4: 0, D5: 0, D6: 0 };
    }

    // 转换答案为UserAnswers格式
    const getAnswerVal = (qId: number) => {
      const ans = answers.find(a => a.questionId === qId);
      return ans?.answer;
    };

    const userAnswers = {
      role: profile.role,
      industry: profile.industry,
      scale: profile.scale,
      q4: (getAnswerVal(4) as string[]) || [],
      q5: (getAnswerVal(5) as string) || '',
      q6: (getAnswerVal(6) as string[]) || [],
      q7: (getAnswerVal(7) as string) || '',
      q8: (getAnswerVal(8) as string[]) || [],
      q9: (getAnswerVal(9) as string) || '',
      q10: (getAnswerVal(10) as string[]) || [],
      q11: (getAnswerVal(11) as string[]) || [],
      q12: (getAnswerVal(12) as string[]) || [],
      q13: (getAnswerVal(13) as string[]) || [],
      q14: (getAnswerVal(14) as string) || '',
      q15: (getAnswerVal(15) as string[]) || [],
      q16: (getAnswerVal(16) as string[]) || [],
      q17: (getAnswerVal(17) as string) || '',
      q18: (getAnswerVal(18) as string[]) || [],
      q19: (getAnswerVal(19) as string[]) || [],
      q20: (getAnswerVal(20) as string[]) || [],
      q21: (getAnswerVal(21) as string) || '',
      q22: (getAnswerVal(22) as string) || '',
      q23: (getAnswerVal(23) as string[]) || [],
      q24: (getAnswerVal(24) as string) || '',
      q25: (getAnswerVal(25) as string) || '',
      q26: (getAnswerVal(26) as string) || '',
    };

    return calcFullScores(freeScores, userAnswers);
  }, [freeScores, answers, profile]);

  const totalScore = useMemo(() => calcFullTotalScore(fullScores), [fullScores]);
  const segment = getSegment(totalScore);

  // 获取AI洞察
  useEffect(() => {
    if (!freeScores) {
      router.push('/quiz');
      return;
    }

    const fetchInsights = async () => {
      const q12Ans = (answers.find(a => a.questionId === 12)?.answer as string[]) || [];
      const q11Ans = (answers.find(a => a.questionId === 11)?.answer as string[]) || [];

      const userData = {
        industry: profile.industry || '零售',
        scale: profile.scale || '50人以下',
        role: profile.role || '企业决策者',
        scores: fullScores,
        goals: q12Ans,
        painPoints: q11Ans,
      };

      // 9个模块并行请求
      const moduleTypes = [
        'asset', 'quality', 'application', 'planning',
        'comprehensive', 'security', 'policy', 'benchmark', 'strategy'
      ];

      try {
        const results = await Promise.allSettled(
          moduleTypes.map(type =>
            fetch('/api/ai/generate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                moduleType: type,
                stage: 'full',
                userData,
              }),
            }).then(r => r.json())
          )
        );

        const newInsights: InsightModule[] = EXPERT_TITLES.map((expert, i) => ({
          id: expert.id,
          title: expert.title,
          emoji: expert.emoji,
          content: results[i].status === 'fulfilled' ? (results[i].value as { content: string }).content || '' : '',
        }));

        setInsights(newInsights);
      } catch {
        // 降级：留空
      }

      setLoading(false);
    };

    fetchInsights();
  }, [freeScores, answers, profile, fullScores, router]);

  // 提交线索
  const handleSubmitLead = async () => {
    if (!leadForm.name || !leadForm.phone) {
      alert('请填写姓名和手机号');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/lead/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadForm.name,
          phone: leadForm.phone,
          company: leadForm.company,
          needs: leadForm.needs,
          pains: leadForm.pains,
        }),
      });

      if (res.ok) {
        setSubmitSuccess(true);
        setTimeout(() => {
          setShowLeadModal(false);
          setSubmitSuccess(false);
        }, 2000);
      } else {
        alert('提交失败，请重试');
      }
    } catch {
      alert('网络错误，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  // 切换选项
  const toggleOption = (field: 'needs' | 'pains', value: string) => {
    setLeadForm(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(v => v !== value)
        : [...prev[field], value],
    }));
  };

  // 段位颜色
  const getSegmentColor = (level: number) => {
    const colors = [
      'text-gray-400',
      'text-blue-400',
      'text-yellow-400',
      'text-orange-400',
      'text-green-400',
    ];
    return colors[level - 1] || colors[0];
  };

  // 维度标签颜色
  const getDimensionColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-cyan-400';
    if (score >= 40) return 'text-yellow-400';
    return 'text-orange-400';
  };

  if (!freeScores) {
    return null;
  }

  return (
    <div className="min-h-screen pb-40 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* 顶部报告头 */}
      <div className="relative overflow-hidden">
        {/* 背景光效 */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
          <div className="absolute top-20 left-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 py-10 px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs mb-4">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            完整版报告 · 六维深度分析
          </div>

          <p className="text-sm text-gray-400 mb-3">您的数据价值综合得分</p>
          <div className="text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 tabular-nums mb-3">
            {totalScore}
          </div>
          <div className={`text-xl font-bold ${getSegmentColor(segment.level)} mb-2`}>
            {segment.name}
          </div>
          <p className="text-sm text-gray-400">{segment.description}</p>
        </div>
      </div>

      <div className="max-w-xl mx-auto px-4 space-y-6">
        {/* 六维雷达图 */}
        <div className="card relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-purple-500/5" />
          <div className="relative">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-cyan-400">⬡</span>
              六维能力雷达图
            </h3>
            <div className="h-80">
              <RadarChart scores={fullScores} stage="full" />
            </div>
          </div>
        </div>

        {/* 六维得分详情 */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span className="text-cyan-400">📊</span>
            六维能力详情
          </h3>
          <div className="space-y-3">
            {(Object.keys(FULL_DIMENSION_NAMES) as Array<keyof typeof FULL_DIMENSION_NAMES>).map(dim => (
              <div key={dim} className="flex items-center gap-3">
                <div className="w-24 text-sm text-gray-400">{FULL_DIMENSION_NAMES[dim]}</div>
                <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${getDimensionColor(fullScores[dim]).replace('text-', 'bg-')}`}
                    style={{ width: `${fullScores[dim]}%` }}
                  />
                </div>
                <div className={`w-12 text-right text-sm font-semibold ${getDimensionColor(fullScores[dim])}`}>
                  {fullScores[dim]}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 9个AI洞察模块 */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <span className="text-cyan-400">🧠</span>
            九位专家深度洞察
          </h3>

          {EXPERT_TITLES.map(expert => {
            const insight = insights.find(i => i.id === expert.id);
            const hasContent = insight?.content;

            return (
              <div key={expert.id} className="card">
                <h4 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
                  <span className="text-xl">{expert.emoji}</span>
                  {expert.title}
                </h4>
                {loading ? (
                  <SkeletonLoader lines={3} />
                ) : hasContent ? (
                  <div className="text-gray-300 leading-relaxed space-y-2">
                    {insight!.content.split('\n').filter(Boolean).map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 italic">暂无洞察内容</p>
                )}
              </div>
            );
          })}
        </div>

        {/* 领取完整报告 */}
        <div className="fixed bottom-0 left-0 right-0 glass border-t border-white/10 p-4 z-30">
          <div className="max-w-xl mx-auto space-y-3">
            <button
              onClick={() => setShowLeadModal(true)}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-500 text-white font-semibold shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all"
            >
              领取完整报告 · 获取可执行方案
            </button>
            <p className="text-center text-xs text-gray-500">
              填写信息，获取专属数据化转型路线图
            </p>
          </div>
        </div>
      </div>

      {/* 线索收集弹窗 */}
      {showLeadModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          {/* 遮罩 */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowLeadModal(false)}
          />

          {/* 弹窗内容 */}
          <div className="relative w-full sm:max-w-md bg-slate-900 rounded-t-2xl sm:rounded-2xl border border-white/10 max-h-[90vh] overflow-y-auto">
            {/* 头部 */}
            <div className="sticky top-0 bg-slate-900 border-b border-white/10 p-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">领取完整报告</h3>
                <p className="text-xs text-gray-400">获取您的专属数据化转型方案</p>
              </div>
              <button
                onClick={() => setShowLeadModal(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-gray-400 hover:bg-white/20"
              >
                ✕
              </button>
            </div>

            <div className="p-4 space-y-5">
              {submitSuccess ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">✅</div>
                  <p className="text-lg font-semibold text-white">提交成功！</p>
                  <p className="text-sm text-gray-400 mt-1">顾问将在24小时内联系您</p>
                </div>
              ) : (
                <>
                  {/* 姓名 */}
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      姓名 <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={leadForm.name}
                      onChange={e => setLeadForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="请输入您的姓名"
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>

                  {/* 手机号 */}
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      手机号 <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="tel"
                      value={leadForm.phone}
                      onChange={e => setLeadForm(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="请输入手机号码"
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>

                  {/* 公司 */}
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">公司名称</label>
                    <input
                      type="text"
                      value={leadForm.company}
                      onChange={e => setLeadForm(prev => ({ ...prev, company: e.target.value }))}
                      placeholder="请输入公司名称（选填）"
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>

                  {/* 职位 */}
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">您的职位</label>
                    <div className="grid grid-cols-2 gap-2">
                      {POSITION_OPTIONS.map(opt => (
                        <button
                          key={opt}
                          onClick={() => setLeadForm(prev => ({ ...prev, position: opt }))}
                          className={`px-3 py-2 rounded-lg text-sm border transition-all ${
                            leadForm.position === opt
                              ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
                              : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 需求5选 */}
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      您最关注的需求（可多选，最多3项）
                    </label>
                    <div className="space-y-2">
                      {NEED_OPTIONS.map(opt => (
                        <button
                          key={opt}
                          onClick={() => {
                            if (leadForm.needs.includes(opt)) {
                              toggleOption('needs', opt);
                            } else if (leadForm.needs.length < 3) {
                              toggleOption('needs', opt);
                            }
                          }}
                          className={`w-full px-4 py-3 rounded-xl text-sm text-left border transition-all ${
                            leadForm.needs.includes(opt)
                              ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
                              : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 痛点6选 */}
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      当前最大的痛点（可多选，最多3项）
                    </label>
                    <div className="space-y-2">
                      {PAIN_OPTIONS.map(opt => (
                        <button
                          key={opt}
                          onClick={() => {
                            if (leadForm.pains.includes(opt)) {
                              toggleOption('pains', opt);
                            } else if (leadForm.pains.length < 3) {
                              toggleOption('pains', opt);
                            }
                          }}
                          className={`w-full px-4 py-3 rounded-xl text-sm text-left border transition-all ${
                            leadForm.pains.includes(opt)
                              ? 'bg-orange-500/20 border-orange-500 text-orange-400'
                              : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 提交按钮 */}
                  <button
                    onClick={handleSubmitLead}
                    disabled={submitting}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-500 text-white font-semibold shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all disabled:opacity-50"
                  >
                    {submitting ? '提交中...' : '立即领取完整报告'}
                  </button>

                  <p className="text-center text-xs text-gray-500">
                    您的信息将严格保密，仅用于专业顾问联系
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
