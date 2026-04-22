'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizStore } from '@/lib/store/useQuizStore';
import { paidQuestions, questions } from '@/lib/config/questions';
import { industries, getOpportunities } from '@/lib/config/industries';
import { getHint } from '@/lib/config/scaleHints';

export default function FullQuizPage() {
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
  } = useQuizStore();

  const [loading, setLoading] = useState(false);

  const totalPaidQuestions = 18; // Q13-Q30

  // 初始化：从第13题开始
  useEffect(() => {
    // 设置为付费阶段
    setStage('full');
    // 如果当前题目ID小于13，重置到13
    if (currentQuestionId < 13) {
      setCurrentQuestion(13);
    }
  }, []);

  // 获取当前题目
  const currentQ = questions.find(q => q.id === currentQuestionId);

  // 计算进度（付费18题）
  const paidProgress = Math.max(0, currentQuestionId - 12);
  const progress = (paidProgress / totalPaidQuestions) * 100;

  // 动态获取选项
  const getOptions = (q: typeof currentQ) => {
    if (!q) return [];
    if (q.id === 19) return getOpportunities(profile.industry || 'retail');
    return q.options;
  };

  const options = getOptions(currentQ);

  const handleNext = async () => {
    if (!currentQ) return;

    const currentAnswer = getAnswer(currentQ.id);
    if (!currentAnswer || (Array.isArray(currentAnswer) && currentAnswer.length === 0)) {
      alert('请先选择答案');
      return;
    }

    setLoading(true);

    // 付费版完成（第30题）
    if (currentQuestionId === 30) {
      router.push('/transition?stage=full');
      return;
    }

    // 下一题
    const nextId = currentQuestionId + 1;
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
              第 {paidProgress} / {totalPaidQuestions} 题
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
            {loading ? '处理中...' : currentQuestionId === 30 ? '查看完整报告' : '下一步'}
          </button>

          {/* 付费版进度提示 */}
          <p className="text-center text-xs text-gray-500 mt-3">
            完成剩余18题，获取完整诊断报告
          </p>
        </div>
      </div>
    </div>
  );
}
