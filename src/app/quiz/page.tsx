'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuizStore } from '@/lib/store/useQuizStore';
import { questions } from '@/lib/config/questions';
import { industries, getDataAssets, getOpportunities } from '@/lib/config/industries';
import { getHint } from '@/lib/config/scaleHints';
import { calcFreeScores, calcTotalScore, getSegment, getBlocker, DIMENSION_NAMES } from '@/lib/engine/scoringEngine';
import confetti from 'canvas-confetti';

export default function QuizPage() {
  const router = useRouter();
  const {
    profile,
    setProfile,
    getAnswer,
    setAnswer,
    currentQuestionId,
    setCurrentQuestion,
    stage,
    setStage,
    setFreeScores,
  } = useQuizStore();

  const [loading, setLoading] = useState(false);

  const totalFreeQuestions = 12;
  const totalPaidQuestions = 18;

  // 计算进度
  const currentQ = questions.find(q => q.id === currentQuestionId);
  const currentIndex = questions.findIndex(q => q.id === currentQuestionId);
  const totalQuestions = stage === 'free' ? totalFreeQuestions : totalPaidQuestions;
  const progressInStage = stage === 'free'
    ? Math.min(currentQuestionId, totalFreeQuestions)
    : Math.max(0, currentQuestionId - totalFreeQuestions);
  const progress = stage === 'free'
    ? (progressInStage / totalFreeQuestions) * 100
    : ((progressInStage) / totalPaidQuestions) * 100;

  // 动态获取选项
  const getOptions = (q: typeof currentQ) => {
    if (!q) return [];
    if (q.id === 2) return industries.map(i => `${i.icon} ${i.name}`);
    if (q.id === 4) return getDataAssets(profile.industry || 'retail');
    if (q.id === 19) return getOpportunities(profile.industry || 'retail');
    return q.options;
  };

  const options = getOptions(currentQ);

  // 提交免费版答案
  const submitFreeQuiz = async () => {
    const answers = useQuizStore.getState().answers.filter(a => a.questionId <= 12);
    const profileData = useQuizStore.getState().profile;

    // 构建评分数据
    const q4Ans = (answers.find(a => a.questionId === 4)?.answer as string[]) || [];
    const q5Ans = (answers.find(a => a.questionId === 5)?.answer as string) || '';
    const q6Ans = (answers.find(a => a.questionId === 6)?.answer as string[]) || [];
    const q7Ans = (answers.find(a => a.questionId === 7)?.answer as string) || '';
    const q8Ans = (answers.find(a => a.questionId === 8)?.answer as string[]) || [];
    const q9Ans = (answers.find(a => a.questionId === 9)?.answer as string) || '';
    const q10Ans = (answers.find(a => a.questionId === 10)?.answer as string[]) || [];
    const q11Ans = (answers.find(a => a.questionId === 11)?.answer as string[]) || [];
    const q12Ans = (answers.find(a => a.questionId === 12)?.answer as string[]) || [];

    const scores = calcFreeScores({
      role: profileData.role,
      industry: profileData.industry || 'retail',
      scale: profileData.scale || '50人以下',
      q4: q4Ans,
      q5: q5Ans,
      q6: q6Ans,
      q7: q7Ans,
      q8: q8Ans,
      q9: q9Ans,
      q10: q10Ans,
      q11: q11Ans,
      q12: q12Ans,
    });

    const total = calcTotalScore(scores);
    const segment = getSegment(total);

    setFreeScores(scores);
    localStorage.setItem('dati_free_result', JSON.stringify({ scores, total, segment }));
    router.push('/transition?stage=free');
  };

  const handleNext = async () => {
    if (!currentQ) return;

    const currentAnswer = getAnswer(currentQ.id);
    if (!currentAnswer || (Array.isArray(currentAnswer) && currentAnswer.length === 0)) {
      alert('请先选择答案');
      return;
    }

    // 记录画像题
    if (currentQ.id === 1) {
      const idx = options.findIndex((o: string) => currentAnswer === o);
      setProfile({ ...profile, role: currentAnswer as string });
    }
    if (currentQ.id === 2) {
      const selected = industries.find(i => `${i.icon} ${i.name}` === currentAnswer);
      setProfile({ ...profile, industry: selected?.code || 'other' });
    }
    if (currentQ.id === 3) {
      setProfile({ ...profile, scale: currentAnswer as string });
    }

    setLoading(true);

    // 免费版完成
    if (stage === 'free' && currentQ.id === totalFreeQuestions) {
      await submitFreeQuiz();
      return;
    }

    // 付费版完成
    if (stage === 'full' && currentQ.id === 30) {
      router.push('/transition?stage=full');
      return;
    }

    // 下一题
    const nextId = currentQ.id + 1;

    // 免费版最后一题 → 跳转过渡页
    if (stage === 'free' && nextId === 13) {
      await submitFreeQuiz();
      return;
    }

    setCurrentQuestion(nextId);
    setLoading(false);
  };

  // 处理选项变化
  const handleOptionChange = (option: string, isMultiple: boolean) => {
    if (isMultiple) {
      const current = (getAnswer(currentQ!.id) as string[]) || [];
      const newAnswer = current.includes(option)
        ? current.filter(o => o !== option)
        : [...current, option];
      setAnswer(currentQ!.id, newAnswer);
    } else {
      setAnswer(currentQ!.id, option);
    }
  };

  // 文本题处理
  const handleTextChange = (value: string) => {
    setAnswer(currentQ!.id, value);
  };

  if (!currentQ) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">加载中...</p>
      </div>
    );
  }

  const isMultiple = currentQ.type === 'multiple';
  const isText = currentQ.type === 'text';
  const currentAnswer = getAnswer(currentQ.id);
  const scale = profile.scale || '50人以下';
  const hint = getHint(currentQ.id, scale);

  return (
    <div className="min-h-screen flex flex-col">
      {/* 顶部进度 */}
      <div className="sticky top-0 z-20 glass border-b border-white/10">
        <div className="max-w-xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400">
              第 {currentIndex + 1} / {stage === 'free' ? totalFreeQuestions : 30} 题
            </span>
            <span className="text-xs text-cyan-400">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      {/* 题目内容 */}
      <div className="flex-1 max-w-xl mx-auto w-full px-4 py-8">
        {/* 题目 */}
        <h2 className="text-xl font-semibold text-white mb-2">
          {currentQ.title}
        </h2>

        {/* 规模注释 */}
        {hint && (
          <p className="text-sm text-gray-400 mb-6 flex items-start gap-1">
            <span className="text-cyan-400 mt-0.5">💡</span>
            {hint}
          </p>
        )}

        {/* 选项 */}
        <div className="space-y-3">
          {isText ? (
            <textarea
              className="input min-h-32 resize-none"
              placeholder="请输入您的想法（选填）"
              value={(currentAnswer as string) || ''}
              onChange={(e) => handleTextChange(e.target.value)}
            />
          ) : (
            options.map((option: string) => {
              const isSelected = isMultiple
                ? ((currentAnswer as string[]) || []).includes(option)
                : currentAnswer === option;
              return (
                <button
                  key={option}
                  onClick={() => handleOptionChange(option, isMultiple)}
                  className={`
                    w-full text-left px-5 py-4 rounded-xl border transition-all duration-200
                    ${isSelected
                      ? 'option-selected border-cyan-400'
                      : 'glass border-white/10 hover:border-white/20'
                    }
                  `}
                >
                  <span className="text-white">{option}</span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* 底部按钮 */}
      <div className="sticky bottom-0 glass border-t border-white/10">
        <div className="max-w-xl mx-auto px-4 py-4">
          <button
            onClick={handleNext}
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? '处理中...' : '下一步'}
          </button>

          {/* 免费版进度提示 */}
          {stage === 'free' && currentQuestionId <= 12 && (
            <p className="text-center text-xs text-gray-500 mt-3">
              免费完成前12题，获取简版报告
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
