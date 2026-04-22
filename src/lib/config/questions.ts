// 30道题完整配置
export interface Question {
  id: number;
  stage: number;
  type: 'single' | 'multiple' | 'text';
  title: string;
  options: string[];
}

export const questions: Question[] = [
  // ============ 第一阶段：基本情况 (1-3) ============
  {
    id: 1,
    stage: 1,
    type: 'single',
    title: '您的角色是？',
    options: ['企业决策者', '业务负责人', '技术/数据负责人', '数据相关执行者', '其他'],
  },
  {
    id: 2,
    stage: 1,
    type: 'single',
    title: '您所在的行业是？',
    options: [], // 从行业配置动态加载
  },
  {
    id: 3,
    stage: 1,
    type: 'single',
    title: '贵司的人员规模是？',
    options: ['50人以下', '50人以上'],
  },

  // ============ 第二阶段：数据现状及质量 (4-7) ============
  {
    id: 4,
    stage: 2,
    type: 'multiple',
    title: '以下哪些数据贵司目前已有记录？（多选）',
    options: [], // 从行业配置动态加载
  },
  {
    id: 5,
    stage: 2,
    type: 'single',
    title: '核心业务数据主要是如何记录和存储的？',
    options: ['手工记录', '各业务系统独立记录', '部分系统打通', '已建立数仓/湖', '不清楚'],
  },
  {
    id: 6,
    stage: 2,
    type: 'multiple',
    title: '数据质量存在以下哪些问题？（多选）',
    options: ['整体良好', '数据缺失', '口径打架', '更新滞后', '脏数据', '数据孤岛'],
  },
  {
    id: 7,
    stage: 2,
    type: 'single',
    title: '对自家数据的信任程度是？',
    options: ['完全不信任', '半信半疑', '核心数据基本信任', '高度信任'],
  },

  // ============ 第三阶段：数据应用情况 (8-11) ============
  {
    id: 8,
    stage: 3,
    type: 'multiple',
    title: '数据在以下哪些场景中实际应用？（多选）',
    options: ['日常报表', '事后归因', '运营优化', '预测预警', '智能决策', '对外变现', '用得不多'],
  },
  {
    id: 9,
    stage: 3,
    type: 'single',
    title: '数据分析通常能做到什么深度？',
    options: ['做得不多', '发生了什么', '为什么发生', '将会发生什么', '该怎么办'],
  },
  {
    id: 10,
    stage: 3,
    type: 'multiple',
    title: '数据应用带来了哪些实际成效？（多选）',
    options: ['省钱了', '赚钱了', '提效了', '避坑了', '被认可了', '说不清'],
  },
  {
    id: 11,
    stage: 3,
    type: 'multiple',
    title: '数据应用的主要阻力是？（多选）',
    options: ['质量太差', '取数太慢', '工具不好用', '没数据习惯', '领导不重视', '人才不足', '无明显阻力'],
  },

  // ============ 第四阶段：预期目标 (12) ============
  {
    id: 12,
    stage: 4,
    type: 'multiple',
    title: '未来1-2年，在数据领域最想实现的核心目标是？（多选）',
    options: ['增收', '降本', '提效', '创新', '合规避险', '先看看'],
  },

  // ============ 第五阶段：安全合规 (13-17) ============
  {
    id: 13,
    stage: 5,
    type: 'multiple',
    title: '以下数据安全措施，哪些已经落地？（多选）',
    options: ['备份容灾', '权限管控', '脱敏加密', '日志审计', '防火墙', '均未开展'],
  },
  {
    id: 14,
    stage: 5,
    type: 'single',
    title: '数据安全制度与事件最符合哪一项？',
    options: ['无制度', '有制度但靠自觉', '有制度并培训', '制度完善且演练'],
  },
  {
    id: 15,
    stage: 5,
    type: 'multiple',
    title: '数据来源与采集符合以下哪些规范？（多选）',
    options: ['内部数据清晰', '用户授权清晰', '外部数据有证明', '留意爬虫协议', '不确定'],
  },
  {
    id: 16,
    stage: 5,
    type: 'multiple',
    title: '数据内部使用做到了哪些？（多选）',
    options: ['敏感脱敏', '权限控制', '导出审批', '测试脱敏', '多数没做到'],
  },
  {
    id: 17,
    stage: 5,
    type: 'single',
    title: '合规体系与意识处于哪个阶段？',
    options: ['探索期', '起步期', '建设期', '成熟期'],
  },

  // ============ 第六阶段：政策与趋势 (18-21) ============
  {
    id: 18,
    stage: 6,
    type: 'multiple',
    title: '以下数据政策，您了解哪些？（多选）',
    options: ['数据二十条', '数据产权登记', '数据流通交易', '为优质数据付费', '数据资产入表', '高质量数据集', '数据要素×', '个保法/数安法', '国家数据局', '不了解'],
  },
  {
    id: 19,
    stage: 6,
    type: 'multiple',
    title: '以下行业数据机遇，哪些与您相关？（多选）',
    options: [], // 从行业配置动态加载
  },
  {
    id: 20,
    stage: 6,
    type: 'multiple',
    title: '数据资产化实践中，做到了哪些？（多选）',
    options: ['内部应用有效益', '对外变现', '入表与登记', '资本化运作', '都没有'],
  },
  {
    id: 21,
    stage: 6,
    type: 'single',
    title: '面对政策机遇，您的行动意愿是？',
    options: ['观望中', '有兴趣没头绪', '已在学习', '已有初步行动', '已走在前面'],
  },

  // ============ 第七阶段：组织文化 (22-26) ============
  {
    id: 22,
    stage: 7,
    type: 'single',
    title: '数据战略明确度如何？',
    options: ['没有', '口头规划', '年度目标', '中长期战略', '不清楚'],
  },
  {
    id: 23,
    stage: 7,
    type: 'multiple',
    title: '数据组织架构包含哪些？（多选）',
    options: ['数据分析师', '数据工程师', '数据产品经理', 'CDO', 'IT兼管', '业务各自负责', '无人专职'],
  },
  {
    id: 24,
    stage: 7,
    type: 'single',
    title: '主流决策方式是？',
    options: ['经验驱动', '经验为主', '数据为主', '数据驱动'],
  },
  {
    id: 25,
    stage: 7,
    type: 'single',
    title: '数据人才与培训情况？',
    options: ['无培训', '偶尔分享', '定期培训', '体系化提升'],
  },
  {
    id: 26,
    stage: 7,
    type: 'single',
    title: '数据价值激励机制？',
    options: ['无', '口头鼓励', '纳入KPI', '奖励+晋升'],
  },

  // ============ 第八阶段：深层目标 (27-30) ============
  {
    id: 27,
    stage: 8,
    type: 'multiple',
    title: '最希望突破的具体场景？（多选）',
    options: ['客户洞察', '营销优化', '销售提升', '供应链提效', '产品改进', '风险预警', '数据变现', '其他'],
  },
  {
    id: 28,
    stage: 8,
    type: 'multiple',
    title: '当前最大的困惑或阻力？（多选）',
    options: ['推进顺利', '质量太差', '不知从哪下手', '领导不重视', '没资源', '工具落后', '业务不配合', '被概念搞晕'],
  },
  {
    id: 29,
    stage: 8,
    type: 'single',
    title: '是否有数据资本化意愿？',
    options: ['暂无', '有兴趣了解', '计划中', '已启动'],
  },
  {
    id: 30,
    stage: 8,
    type: 'text',
    title: '关于数据价值实现，您还有什么想说的？（选填）',
    options: [],
  },
];

// 免费版题目（1-12题）
export const freeQuestions = questions.filter(q => q.id <= 12);

// 付费版题目（13-30题）
export const paidQuestions = questions.filter(q => q.id >= 13 && q.id <= 30);
