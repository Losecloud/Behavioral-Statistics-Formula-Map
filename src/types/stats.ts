export type ClusterType = 
  | 'foundation'      // 描述统计基石 (Ch 1-4)
  | 'data_mining'     // 数据挖掘基础 (商业数据分析 1.6)
  | 'sampling'        // 概率抽样与标准化枢纽 (Ch 5-7)
  | 'paradigm'        // 假设检验总纲 (Ch 8)
  | 't_branch'        // t 检验分支族 (Ch 9-11)
  | 'anova_branch'    // 方差分析分支族 (Ch 12-13)
  | 'convergence'     // 两线汇合与终极关联 (F = t²)
  | 'relation_chi';   // 相关、回归与卡方支线 (Ch 14-15)

export interface FormulaDecomposition {
  signal?: string;        // 信号（分子/处理效应）
  noise?: string;         // 噪声（分母/标准误/误差均方）
  dfExpression?: string;  // 自由度构成
  sourceOrigin?: string;  // 终极源头 (如: 离均差平方和 SS 与样本容量 n)
  keyInsight?: string;    // 核心心法 (例如: 消除个体差异、无偏估计等)
}

export interface InputVariableExplanation {
  symbol: string; // LaTeX formatted symbol (e.g. "\\sigma_M")
  label: string;  // Functional explanation (e.g. "标准误")
  targetNodeId?: string; // Corresponding upstream node ID for hover/click interaction
}

export interface StatNode {
  id: string;
  name: string;
  aliases?: string[];     // 常用英文缩写 / 中文别名（仅用于搜索命中，如 SSE、MSE、RMSE）
  latex: string;
  altFormula?: string | string[];
  chapter: string;
  cluster: ClusterType;
  clusterName: string;
  role: 'foundation' | 'signal' | 'noise' | 'statistic' | 'effect_size' | 'inference';
  summary: string;
  decomposition?: FormulaDecomposition;
  inputExplanations?: InputVariableExplanation[]; // 输入端解释（上游函数变量信息）
  upstreamIds: string[];   // 来源公式/概念 (父节点)
  downstreamIds: string[]; // 衍生的公式/概念 (子节点)
  examPitfall?: string;    // 考研与应用陷阱
  x: number;               // 画布坐标 X
  y: number;               // 画布坐标 Y
  width?: number;
  height?: number;
}

export type EdgeSide = 'top' | 'right' | 'bottom' | 'left';

export interface StatEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  type?: 'primary' | 'noise_feed' | 'signal_feed' | 'branch_split' | 'convergence';
  sourceAnchor?: EdgeSide;        // 指定起点所在边（默认右侧）
  targetAnchor?: EdgeSide;        // 指定终点所在边（默认左侧）
  sourceAnchorOffset?: number;    // 起点沿该边中心的像素偏移
  targetAnchorOffset?: number;    // 终点沿该边中心的像素偏移
}

export type StrongRelationKind =
  | 'derivation'     // 公式推导演化（如 t 由 z 演化）
  | 'same_root'      // 同根同源（共享同一数学源头）
  | 'same_formula'   // 公式同构（仅替换符号/估计量）
  | 'same_family'    // 同类归属（同一族检验或同一类指标）
  | 'dependency';    // 直接依赖但图中未画连线

/**
 * 强关联规则：用于在直接连线（蓝色上游 / 紫色下游）之外，
 * 补充识别同源、同构、隐式推导等同样属于“核心上下游”的知识卡片。
 * source 为上游、target 为下游；高亮时按双向关联处理。
 */
export interface StrongLink {
  id: string;
  source: string;
  target: string;
  kind: StrongRelationKind;
  reason: string;
}
