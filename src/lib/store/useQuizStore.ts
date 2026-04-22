import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface QuizAnswer {
  questionId: number;
  answer: string | string[];
}

export interface UserProfile {
  role: string;
  industry: string;
  scale: string;
}

interface QuizState {
  // 用户画像
  profile: UserProfile;
  // 答案列表
  answers: QuizAnswer[];
  // 当前题目ID
  currentQuestionId: number;
  // 答题阶段
  stage: 'free' | 'full';
  // 是否已登录
  isLoggedIn: boolean;
  // 用户ID（登录后）
  userId: string | null;
  // 临时会话ID
  sessionId: string;
  // 是否已完成免费报告
  hasFreeReport: boolean;
  // 免费版得分
  freeScores: { D1: number; D2: number; D3: number; D4: number } | null;

  // Actions
  setProfile: (profile: UserProfile) => void;
  setAnswer: (questionId: number, answer: string | string[]) => void;
  getAnswer: (questionId: number) => string | string[] | undefined;
  setCurrentQuestion: (id: number) => void;
  setStage: (stage: 'free' | 'full') => void;
  setLoggedIn: (isLoggedIn: boolean, userId: string) => void;
  setFreeScores: (scores: { D1: number; D2: number; D3: number; D4: number }) => void;
  reset: () => void;
}

// 生成临时会话ID
function generateSessionId(): string {
  return 'session_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
}

const initialState = {
  profile: { role: '', industry: '', scale: '' },
  answers: [] as QuizAnswer[],
  currentQuestionId: 1,
  stage: 'free' as 'free' | 'full',
  isLoggedIn: false,
  userId: null,
  sessionId: generateSessionId(),
  hasFreeReport: false,
  freeScores: null,
};

export const useQuizStore = create<QuizState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setProfile: (profile) => set({ profile }),

      setAnswer: (questionId, answer) => {
        const answers = get().answers;
        const existing = answers.findIndex(a => a.questionId === questionId);
        if (existing >= 0) {
          const newAnswers = [...answers];
          newAnswers[existing] = { questionId, answer };
          set({ answers: newAnswers });
        } else {
          set({ answers: [...answers, { questionId, answer }] });
        }
      },

      getAnswer: (questionId) => {
        const answer = get().answers.find(a => a.questionId === questionId);
        return answer?.answer;
      },

      setCurrentQuestion: (id) => set({ currentQuestionId: id }),

      setStage: (stage) => set({ stage }),

      setLoggedIn: (isLoggedIn, userId) => set({ isLoggedIn, userId }),

      setFreeScores: (scores) => set({ freeScores: scores, hasFreeReport: true }),

      reset: () => set({ ...initialState, sessionId: generateSessionId() }),
    }),
    {
      name: 'dati-quiz-storage',
      partialize: (state) => ({
        profile: state.profile,
        answers: state.answers,
        stage: state.stage,
        isLoggedIn: state.isLoggedIn,
        userId: state.userId,
        sessionId: state.sessionId,
        hasFreeReport: state.hasFreeReport,
        freeScores: state.freeScores,
      }),
    }
  )
);
