import { getBenchmark } from '../config/industries';

// ============ 各题目分值映射 ============

// Q5 阶梯计分
const Q5_SCORES: Record<string, number> = {
  '手工记录': 20,
  '各业务系统独立记录': 40,
  '部分系统打通': 70,
  '已建立数仓/湖': 100,
  '不清楚': 20,
};

// Q7 阶梯计分
const Q7_SCORES: Record<string, number> = {
  '完全不信任': 0,
  '半信半疑': 30,
  '核心数据基本信任': 70,
  '高度信任': 100,
};

// Q9 阶梯计分
const Q9_SCORES: Record<string, number> = {
  '做得不多': 0,
  '发生了什么': 25,
  '为什么发生': 55,
  '将会发生什么': 80,
  '该怎么办': 100,
};

// Q8 累加计分
const Q8_SCORES: Record<string, number> = {
  '日常报表': 10,
  '事后归因': 15,
  '运营优化': 20,
  '预测预警': 25,
  '智能决策': 30,
  '对外变现': 35,
  '用得不多': 0,
};

// Q10 累加计分
const Q10_SCORES: Record<string, number> = {
  '省钱了': 25,
  '赚钱了': 25,
  '提效了': 20,
  '避坑了': 15,
  '被认可了': 15,
  '说不清': 0,
};

// Q11 反向扣分
const Q11_SCORES: Record<string, number> = {
  '质量太差': -20,
  '取数太慢': -20,
  '工具不好用': -20,
  '没数据习惯': -20,
  '领导不重视': -20,
  '人才不足': -20,
  '无明显阻力': 0,
};

// Q12 目标累加（每勾一个得20分）
const Q12_SCORE_PER = 20;

// Q13-Q16 累加计分
const Q13_SCORES: Record<string, number> = {
  '备份容灾': 25, '权限管控': 25, '脱敏加密': 20, '日志审计': 15, '防火墙': 15, '均未开展': 0,
};
const Q14_SCORES: Record<string, number> = {
  '无制度': 20, '有制度但靠自觉': 45, '有制度并培训': 75, '制度完善且演练': 100,
};
const Q15_SCORES: Record<string, number> = {
  '内部数据清晰': 30, '用户授权清晰': 30, '外部数据有证明': 20, '留意爬虫协议': 20, '不确定': 0,
};
const Q16_SCORES: Record<string, number> = {
  '敏感脱敏': 30, '权限控制': 30, '导出审批': 20, '测试脱敏': 20, '多数没做到': 0,
};
const Q17_SCORES: Record<string, number> = {
  '探索期': 20, '起步期': 45, '建设期': 75, '成熟期': 100,
};

// Q18-Q21 累加计分
const Q18_SCORES: Record<string, number> = {
  '数据二十条': 15, '数据产权登记': 15, '数据流通交易': 15, '为优质数据付费': 15,
  '数据资产入表': 15, '高质量数据集': 15, '数据要素×': 5, '个保法/数安法': 5, '国家数据局': 5, '不了解': 0,
};
const Q20_SCORES: Record<string, number> = {
  '内部应用有效益': 25, '对外变现': 25, '入表与登记': 30, '资本化运作': 20, '都没有': 0,
};
const Q21_SCORES: Record<string, number> = {
  '观望中': 10, '有兴趣没头绪': 30, '已在学习': 60, '已有初步行动': 85, '已走在前面': 100,
};

// Q22-Q26 计分
const Q22_SCORES: Record<string, number> = {
  '没有': 0, '口头规划': 25, '年度目标': 60, '中长期战略': 100, '不清楚': 0,
};
const Q23_SCORES: Record<string, number> = {
  '数据分析师': 25, '数据工程师': 25, '数据产品经理': 20, 'CDO': 30,
  'IT兼管': 10, '业务各自负责': 5, '无人专职': -20,
};
const Q24_SCORES: Record<string, number> = {
  '经验驱动': 10, '经验为主': 35, '数据为主': 70, '数据驱动': 100,
};
const Q25_SCORES: Record<string, number> = {
  '无培训': 10, '偶尔分享': 35, '定期培训': 70, '体系化提升': 100,
};
const Q26_SCORES: Record<string, number> = {
  '无': 0, '口头鼓励': 25, '纳入KPI': 65, '奖励+晋升': 100,
};

// ============ 评分函数 ============

function scoreSingle(answer: string, scoreMap: Record<string, number>): number {
  return scoreMap[answer] ?? 0;
}

function scoreMultiple(answers: string[], scoreMap: Record<string, number>): number {
  if (answers.length === 0) return 0;
  return answers.reduce((sum, a) => sum + (scoreMap[a] ?? 0), 0);
}

function scoreReverse(answers: string[], baseScore: number, deductMap: Record<string, number>): number {
  // 选"无明显阻力"直接100分
  if (answers.includes('无明显阻力') || answers.includes('整体良好') || answers.includes('推进顺利')) {
    return 100;
  }
  const deduct = answers.reduce((sum, a) => sum + (deductMap[a] ?? 0), 0);
  return Math.max(0, baseScore + deduct);
}

// ============ 维度得分计算 ============

export interface FreeScores {
  D1: number; // 数据资产丰度
  D2: number; // 数据质量情况
  D3: number; // 数据应用深度
  D4: number; // 目标行动意愿
}

export interface FullScores extends FreeScores {
  D5: number; // 安全合规能力
  D6: number; // 趋势机遇洞察
}

export interface UserAnswers {
  role: string;
  industry: string;
  scale: string;
  q4: string[];
  q5: string;
  q6: string[];
  q7: string;
  q8: string[];
  q9: string;
  q10: string[];
  q11: string[];
  q12: string[];
  q13?: string[];
  q14?: string;
  q15?: string[];
  q16?: string[];
  q17?: string;
  q18?: string[];
  q19?: string[];
  q20?: string[];
  q21?: string;
  q22?: string;
  q23?: string[];
  q24?: string;
  q25?: string;
  q26?: string;
}

export function calcFreeScores(answers: UserAnswers): FreeScores {
  // D1: 数据资产丰度（Q4 相对评分法）
  const benchmark = getBenchmark(answers.industry, answers.scale);
  const D1 = Math.min((answers.q4.length / benchmark) * 100, 100);

  // D2: 数据质量情况
  const q5Score = scoreSingle(answers.q5, Q5_SCORES);
  const q6Score = scoreReverse(answers.q6, 100, { '数据缺失': -15, '口径打架': -15, '更新滞后': -15, '脏数据': -15, '数据孤岛': -15 });
  const q7Score = scoreSingle(answers.q7, Q7_SCORES);
  const D2 = q5Score * 0.15 + q6Score * 0.40 + q7Score * 0.45;

  // D3: 数据应用深度
  const q8Score = Math.min(scoreMultiple(answers.q8, Q8_SCORES), 100);
  const q9Score = scoreSingle(answers.q9, Q9_SCORES);
  const q10Score = Math.min(scoreMultiple(answers.q10, Q10_SCORES), 100);
  const q11Score = scoreReverse(answers.q11, 100, Q11_SCORES);
  const D3 = q8Score * 0.25 + q9Score * 0.30 + q10Score * 0.20 + q11Score * 0.25;

  // D4: 目标行动意愿（Q12）
  const D4 = Math.min(answers.q12.length * Q12_SCORE_PER, 100);

  return { D1: Math.round(D1), D2: Math.round(D2), D3: Math.round(D3), D4: Math.round(D4) };
}

export function calcFullScores(freeScores: FreeScores, answers: UserAnswers): FullScores {
  // D5: 安全合规能力
  const q13Score = Math.min(scoreMultiple(answers.q13 || [], Q13_SCORES), 100);
  const q14Score = scoreSingle(answers.q14 || '', Q14_SCORES);
  const q15Score = Math.min(scoreMultiple(answers.q15 || [], Q15_SCORES), 100);
  const q16Score = Math.min(scoreMultiple(answers.q16 || [], Q16_SCORES), 100);
  const q17Score = scoreSingle(answers.q17 || '', Q17_SCORES);
  const D5 = q13Score * 0.25 + q14Score * 0.20 + q15Score * 0.20 + q16Score * 0.20 + q17Score * 0.15;

  // D6: 趋势机遇洞察
  const q18Score = Math.min(scoreMultiple(answers.q18 || [], Q18_SCORES), 100);
  const q19Score = Math.min((answers.q19 || []).length * 20, 100); // 每勾一个20分
  const q21Score = scoreSingle(answers.q21 || '', Q21_SCORES);
  const D6 = q18Score * 0.30 + q19Score * 0.40 + q21Score * 0.30;

  // 组织文化（付费版加权综合）
  const q22Score = scoreSingle(answers.q22 || '', Q22_SCORES);
  const q23Score = Math.max(0, scoreMultiple(answers.q23 || [], Q23_SCORES));
  const q24Score = scoreSingle(answers.q24 || '', Q24_SCORES);
  const q25Score = scoreSingle(answers.q25 || '', Q25_SCORES);
  const q26Score = scoreSingle(answers.q26 || '', Q26_SCORES);
  const orgScore = q22Score * 0.20 + q23Score * 0.25 + q24Score * 0.25 + q25Score * 0.15 + q26Score * 0.15;

  // 融合D5/D6
  const D5Final = D5 * 0.5 + orgScore * 0.5;
  const D6Final = D6;

  return {
    ...freeScores,
    D5: Math.round(D5Final),
    D6: Math.round(D6Final),
  };
}

// ============ 总分计算 ============

export function calcTotalScore(freeScores: FreeScores): number {
  return Math.round(
    freeScores.D1 * 0.25 +
    freeScores.D2 * 0.30 +
    freeScores.D3 * 0.35 +
    freeScores.D4 * 0.10
  );
}

export function calcFullTotalScore(fullScores: FullScores): number {
  return Math.round(
    fullScores.D1 * 0.20 +
    fullScores.D2 * 0.25 +
    fullScores.D3 * 0.30 +
    fullScores.D4 * 0.10 +
    fullScores.D5 * 0.10 +
    fullScores.D6 * 0.05
  );
}

// ============ 段位判定 ============

export interface SegmentResult {
  name: string;
  description: string;
  level: number; // 1-5
}

export function getSegment(totalScore: number): SegmentResult {
  if (totalScore <= 30) return { name: '数据沉睡者', description: '数据价值尚未被唤醒，处于起步阶段', level: 1 };
  if (totalScore <= 50) return { name: '数据探索者', description: '已开始尝试用数据，尚未形成体系', level: 2 };
  if (totalScore <= 70) return { name: '数据觉醒者', description: '基础已建立，正向深度应用迈进', level: 3 };
  if (totalScore <= 85) return { name: '数据驱动者', description: '数据融入日常决策，价值持续释放', level: 4 };
  return { name: '数据领跑者', description: '能力行业领先，已实现数据资产化', level: 5 };
}

// ============ 卡点识别 ============

export function getBlocker(freeScores: FreeScores): keyof FreeScores {
  const entries: [keyof FreeScores, number][] = [
    ['D1', freeScores.D1],
    ['D2', freeScores.D2],
    ['D3', freeScores.D3],
    ['D4', freeScores.D4],
  ];
  // 取最低分且<=50的维度，多个取第一个
  const sorted = entries.sort((a, b) => a[1] - b[1]);
  return sorted[0][0];
}

export const DIMENSION_NAMES: Record<keyof FreeScores, string> = {
  D1: '数据资产丰度',
  D2: '数据质量情况',
  D3: '数据应用深度',
  D4: '目标行动意愿',
};

export const FULL_DIMENSION_NAMES: Record<string, string> = {
  D1: '数据资产丰度',
  D2: '数据质量情况',
  D3: '数据应用深度',
  D4: '目标行动意愿',
  D5: '安全合规能力',
  D6: '趋势机遇洞察',
};
