// AI Prompt 模板

export interface PromptData {
  industry: string;
  scale: string;
  role: string;
  scores: { D1: number; D2: number; D3: number; D4: number; D5?: number; D6?: number };
  blocker: string;
  goals: string[];
  painPoints: string[];
  stage: 'free' | 'full';
}

const DIMENSION_NAMES: Record<string, string> = {
  D1: '数据资产丰度',
  D2: '数据质量情况',
  D3: '数据应用深度',
  D4: '目标行动意愿',
  D5: '安全合规能力',
  D6: '趋势机遇洞察',
};

// 核心洞察
export function buildInsightPrompt(data: PromptData): string {
  const { industry, scale, role, scores, blocker, goals } = data;
  const blockerName = DIMENSION_NAMES[blocker] || blocker;

  return `你是数据价值顾问，为企业负责人提供专业的个性化洞察。

用户画像：${industry}行业，${scale}规模，角色是${role}。
得分情况：
- 数据资产丰度：${scores.D1}分
- 数据质量情况：${scores.D2}分
- 数据应用深度：${scores.D3}分
- 目标行动意愿：${scores.D4}分
${scores.D5 !== undefined ? `- 安全合规能力：${scores.D5}分` : ''}
${scores.D6 !== undefined ? `- 趋势机遇洞察：${scores.D6}分` : ''}

得分最低的维度是"${blockerName}"。
用户最想实现的目标是：${goals.join('、')}。

请用2-3句话写核心洞察。要求：
1. 先肯定亮点（哪个维度得分较高，说一句肯定）
2. 再点出卡点（"${blockerName}"是短板，具体说是什么问题）
3. 最后关联用户目标（这个问题不解决，会怎么拖累"${goals.join('、')}"这个目标）
4. 口语化，像专家在说话，不要书面语
5. 不要用"您"字，用"你"
6. 总字数控制在80字以内`;
}

// 连锁影响
export function buildImpactPrompt(data: PromptData): string {
  const { industry, blocker, goals } = data;
  const blockerName = DIMENSION_NAMES[blocker] || blocker;

  return `你是数据价值顾问。

用户是${industry}行业，目标${goals.join('、')}。
卡点是"${blockerName}"（得分最低）。

请解释为什么这个短板会拖累目标，举一个${industry}行业企业的具体例子。

要求：
1. 说明问题的连锁影响是什么
2. 举一个真实场景的例子
3. 50字以内
4. 口语化，像在讲故事`;
}

// 行动清单
export function buildActionsPrompt(data: PromptData): string {
  const { industry, scale, role, blocker, goals } = data;
  const blockerName = DIMENSION_NAMES[blocker] || blocker;

  return `你是数据价值顾问。

用户画像：${industry}行业${scale}规模，角色是${role}。
卡点是"${blockerName}"。
用户目标：${goals.join('、')}。

请生成3步行动清单。要求：
1. 每步一句话，越具体越好
2. 要提到ChatGPT或其他AI工具怎么配合
3. 不要泛泛而谈，要结合${industry}行业的实际情况
4. 格式：
1. [第一步]
2. [第二步]
3. [第三步]`;
}

// 标杆案例
export function buildCasePrompt(data: PromptData): string {
  const { industry, scale, blocker } = data;
  const blockerName = DIMENSION_NAMES[blocker] || blocker;

  return `你是数据价值顾问。

用户画像：${industry}行业${scale}规模，角色是企业负责人。
卡点是"${blockerName}"。

标杆案例：某${industry}企业通过针对"${blockerName}"的数据治理和提升，实现了显著效果——具体做法包括XXXX，效果是YYYY。

请用一句话说明：
1. 该用户和标杆案例的相似之处
2. 该用户可以借鉴的核心经验
20字以内，像在说"你们很像"而不是在描述案例`;
}

// 第一步指令
export function buildFirstStepPrompt(data: PromptData): string {
  const { industry, scale, role, blocker, goals } = data;
  const blockerName = DIMENSION_NAMES[blocker] || blocker;

  return `你是AI使用教练。

用户画像：${industry}行业${scale}规模，角色是${role}。
卡点是"${blockerName}"。
目标：${goals.join('、')}。

请生成一段可复制粘贴到ChatGPT的指令，让AI帮助用户分析"${blockerName}"相关情况。

要求：
1. 指令要具体、可执行、有上下文背景
2. 给出具体的分析框架或问题
3. 长度适中，不要太长
4. 直接是用户可以复制粘贴的prompt`;
}

// 结语
export function buildEndingPrompt(data: PromptData): string {
  const { role, goals } = data;

  return `你是数据价值顾问。

用户角色：${role}。
目标：${goals.join('、')}。

请生成一句鼓励性结语，让用户感觉"我能做到"、"现在就开始也不晚"。
20字以内。
不要用"您"字。
口语化，像朋友在鼓励你。`;
}

// 降级文案
export const FALLBACK_CONTENT: Record<string, string> = {
  insight: '你的数据基础已经有了，关键是要找到最能产生价值的应用场景。建议从最迫切的业务痛点切入，一步步用数据解决问题。',
  impact: '数据问题如果不解决，会直接影响业务决策的质量和效率，最终拖累增长目标。',
  actions: '1. 用ChatGPT分析当前数据现状 2. 找到1个最痛的痛点 3. 设计最小可行数据方案',
  case: '你们都是从小处着手，逐步建立起数据能力的企业，关键是迈出第一步。',
  firstStep: '试试这样问ChatGPT："我是一家' + '行业' + '的' + '角色' + '，在数据' + '卡点' + '方面遇到困难，请帮我分析现状并给出改进建议。"',
  ending: '每个数据领先者，都是从第一个小尝试开始的。你也可以。',
};

// AI模块列表
export type AIModuleType = 'insight' | 'impact' | 'actions' | 'case' | 'firstStep' | 'ending';

export const AI_MODULES_FREE: AIModuleType[] = ['insight', 'impact', 'actions'];

export const AI_MODULES_FULL: AIModuleType[] = ['insight', 'impact', 'actions', 'case', 'firstStep', 'ending'];
