export interface Industry {
  code: string;
  name: string;
  icon: string;
  desc: string;
}

export const industries: Industry[] = [
  { code: 'retail',  name: '零售与消费品',   icon: '🛍️', desc: '卖货的，线上/线下都有' },
  { code: 'finance', name: '金融与保险',      icon: '💰', desc: '管钱的，银行/证券/保险' },
  { code: 'mfg',     name: '工业制造',         icon: '🏭', desc: '造东西的，工厂/供应链' },
  { code: 'ai',      name: '人工智能',         icon: '🤖', desc: '搞AI的，大模型/数据标注' },
  { code: 'health',  name: '医疗健康',         icon: '🏥', desc: '管健康的，医院/药企' },
  { code: 'other',   name: '其他行业',         icon: '📦', desc: '都不像？点这里' },
];

// 第4题：数据资产覆盖度选项（按行业）
export const dataAssetOptions: Record<string, string[]> = {
  retail:  ['商品销售流水', '商品主数据', '会员基础档案', '会员线上行为', '营销活动效果', '门店运营数据'],
  finance: ['客户KYC信息', '账户交易流水', '信贷征信记录', '投资理财行为', '保险保单理赔', '反欺诈预警'],
  mfg:     ['生产设备运行', '生产执行过程', '质量检测缺陷', '物料BOM', '供应链协同', '设备维修记录'],
  ai:      ['训练数据集', '标注数据集', '具身智能交互', '模型评测基准', '用户交互反馈', '算力消耗数据'],
  health:  ['患者就诊记录', '检查检验数据', '用药治疗数据', '医保结算数据', '公卫疾控数据', '医疗设备运行'],
  other:   ['客户基础信息', '核心交易记录', '财务收付款', '产品/服务主数据', '员工档案', '供应商采购数据'],
};

// 第4题评分基准值
export const benchmarkValues: Record<string, { small: number; large: number }> = {
  retail:  { small: 3, large: 5 },
  finance: { small: 4, large: 6 },
  mfg:     { small: 3, large: 5 },
  ai:      { small: 3, large: 5 },
  health:  { small: 4, large: 6 },
  other:   { small: 3, large: 5 },
};

// 第19题：行业数据机遇
export const opportunityOptions: Record<string, string[]> = {
  retail:  ['流量红利消失，留住老客', '库存吃掉利润，自动补货', '营销预算必须听到响', '搜索词反推选品', '复制销冠经验'],
  finance: ['中小微企业增量蓝海', '反欺诈前移', '好司机不该替差司机买单', '骗保识破率提纯利', '经营客户资产'],
  mfg:     ['预测性维护减少停机', '质量是造出来的', '产线瓶颈卡脖子', '能耗降本', '供应商画像'],
  ai:      ['高质量数据集', '大模型落地行业', '机器人物理交互数据', 'AI安全评测', '算力精细化管理'],
  health:  ['AI辅助诊断', '新药研发数据驱动', '真实世界研究', '医保控费精细化管理', '个性化健康管理'],
  other:   ['理解客户', '内部流程降本', '风险预警', '数据是新资产', '决策不凭感觉'],
};

export function getIndustryByCode(code: string): Industry | undefined {
  return industries.find(i => i.code === code);
}

export function getDataAssets(code: string): string[] {
  return dataAssetOptions[code] || dataAssetOptions['other'];
}

export function getOpportunities(code: string): string[] {
  return opportunityOptions[code] || opportunityOptions['other'];
}

export function getBenchmark(code: string, scale: string): number {
  const isSmall = scale === '50人以下';
  const val = benchmarkValues[code] || benchmarkValues['other'];
  return isSmall ? val.small : val.large;
}
