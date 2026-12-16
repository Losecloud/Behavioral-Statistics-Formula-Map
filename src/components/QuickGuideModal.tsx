import React from 'react';
import { MathView } from './MathView';
import { X, GitFork, ArrowDown, Sparkles, CheckCircle2, Link2 } from 'lucide-react';

interface QuickGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFormula: (id: string) => void;
  theme: 'dark' | 'light';
}

export const QuickGuideModal: React.FC<QuickGuideModalProps> = ({
  isOpen,
  onClose,
  onSelectFormula,
  theme,
}) => {
  if (!isOpen) return null;
  const isDark = theme === 'dark';

  return (
    <div className="c278 animate-in fade-in">
      <div
        className={`c279 ${
          isDark
            ? 'c280'
            : 'c281'
        }`}
      >
        {/* Header */}
        <div
          className={`c282 ${
            isDark
              ? 'c11'
              : 'c134'
          }`}
        >
          <div>
            <h2 className="c283">
              <Sparkles className="c57" />
              <span>《行为科学统计精要》×《商业数据分析》· 公式源流解剖核心总纲</span>
            </h2>
            <p className={`c284 ${isDark ? 'c15' : 'c16'}`}>
              从描述统计的原料、数据挖掘的结构，到四大检验的信噪比：看清公式如何长出来
            </p>
          </div>
          <button
            onClick={onClose}
            className={`c23 ${
              isDark
                ? 'c24'
                : 'c25'
            }`}
          >
            <X className="c26" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="c285 space-y-6">
          {/* Universal Formula Box */}
          <div
            className={`c286 ${
              isDark
                ? 'c287'
                : 'c30'
            }`}
          >
            <div className="c288">四大检验共用母式 (The Universal Ratio)</div>
            <div className="c289">
              <MathView
                math="\text{检验统计量} = \frac{\text{获得差异（信号 / 实验效应）}}{\text{偶然误差（噪声 / 估计标准误或理论基准）}} = \frac{\text{数据} - \text{假设}}{\text{标准误}}"
                block
              />
            </div>
            <p className="c290">
              不论单样本、独立样本、相关样本、方差分析还是卡方，本质全是在拿「你发现的差异」去除以「随机噪音或理论基准」。
              比值显著偏离 1，说明效应真实存在。
            </p>
          </div>

          {/* Four Major Test Statistics */}
          <div className={`c291 space-y-3 ${isDark ? 'c292' : 'c293'}`}>
            <div className="c294">
              <ArrowDown className="c57" />
              <span>四大检验最终公式：z / t / F / χ²</span>
            </div>
            <div className="c295">
              {[
                { id: 'z_test_sample', title: 'z 检验', sub: 'σ 已知；标准化的均值差', math: 'z = \\frac{M - \\mu}{\\sigma_M}' },
                { id: 't_single', title: 't 检验', sub: 'σ 未知；单样本 / 独立 / 相关三式同构', math: 't = \\frac{M - \\mu}{S_M}' },
                { id: 'f_ratio', title: 'F 检验', sub: '多组均值；组间均方 / 组内均方', math: 'F = \\frac{MS_{\\text{处理间}}}{MS_{\\text{处理内}}}' },
                { id: 'chi_square', title: 'χ² 检验', sub: '类别频数；实际 vs 期望', math: '\\chi^2 = \\Sigma\\frac{(f_o - f_e)^2}{f_e}' },
              ].map(item => (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectFormula(item.id);
                    onClose();
                  }}
                  className={`c296 ${isDark ? 'c297' : 'c298'}`}
                >
                  <div className="c299">{item.title}</div>
                  <div className="c300">{item.sub}</div>
                  <div className="c301">
                    <MathView math={item.math} />
                  </div>
                </div>
              ))}
            </div>
            <p className="c326">
              四式共用同一个「差异 / 基准」母式：z、t 的分母是标准误，F 的分母是误差均方，χ² 的分母是期望频数；分布形状由 df 决定。
            </p>
            <p className="c326">
              <span className="font-semibold">报告规范｜</span>
              双侧检验显著后，APA 建议报告方向（明确写出「谁显著高于谁」），并保证 t 值的符号与叙述顺序一致。
            </p>
          </div>

          {/* Strong Links Legend */}
          <div className={`c291 space-y-2 ${
            isDark
              ? 'bg-[#241f0c] border-amber-500/40 text-amber-100'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}>
            <div className={`font-bold text-sm flex items-center gap-1.5 ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
              <Link2 className="w-4 h-4" />
              <span>黄色 = 非邻近强关联</span>
            </div>
            <p className="c326">
              蓝色是直接上游，紫色是直接下游；黄色表示公式同构、同根同源或隐式依赖，但不画跨区长线。点击任一节点，画布会用黄色高亮这些关系。
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 text-xs opacity-90">
              <div>样本方差 ↔ 变异系数：s 作 CV 分子</div>
              <div>原始总和 ↔ 百分位数：排序后取分位</div>
            </div>
          </div>

          {/* Two Branches Bifurcation Comparison Matrix */}
          <div className="space-y-3">
            <div className="c302">
              <GitFork className="c303" />
              <span>t 检验与 ANOVA 的平行对照（两类均值检验）</span>
            </div>

            <div
              className={`c304 ${
                isDark ? 'c305' : 'c306'
              }`}
            >
              <table className="c307">
                <thead>
                  <tr
                    className={`c308 ${
                      isDark ? 'c309' : 'c310'
                    }`}
                  >
                    <th className="c311">研究设计类型</th>
                    <th className="c312">t 检验主线（比较均值差）</th>
                    <th className="c313">方差分析 ANOVA 主线（比较多组方差比）</th>
                    <th className="c314">内在同源性</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-[#1e222e]' : 'divide-slate-100'}`}>
                  <tr className={isDark ? 'c315' : 'c316'}>
                    <td className="c317">独立样本设计 (不同被试)</td>
                    <td className="c311">
                      <div className="c299">独立样本 t 检验</div>
                      <div className="c318"><MathView math="t = \frac{M_1 - M_2}{\sqrt{s_p^2/n_1 + s_p^2/n_2}}" /></div>
                      <div className="c319">合并方差 s_p² 加权平均</div>
                    </td>
                    <td className="c311">
                      <div className="c320">单因素独立 ANOVA</div>
                      <div className="c318"><MathView math="F = \frac{MS_{处理间}}{MS_{处理内}}" /></div>
                      <div className="c319">避免 k≥3 时两两检验 α 膨胀</div>
                    </td>
                    <td className="c321">
                      当 k=2 时，<MathView math="F = t^2" />；
                      且 <MathView math="MS_{处理内} \equiv s_p^2" />！
                    </td>
                  </tr>

                  <tr className={isDark ? 'c315' : 'c316'}>
                    <td className="c317">相关样本设计 (同一被试/配对)</td>
                    <td className="c311">
                      <div className="c299">相关样本 t 检验</div>
                      <div className="c318"><MathView math="t = \frac{M_D}{S_{M_D}}, \quad D = X_2 - X_1" /></div>
                      <div className="c319">做差消去被试个体差异</div>
                    </td>
                    <td className="c311">
                      <div className="c320">重复测量 ANOVA</div>
                      <div className="c318"><MathView math="F = \frac{MS_{处理间}}{MS_{误差}}" /></div>
                      <div className="c319">二阶段分解剥离 SS_被试间</div>
                    </td>
                    <td className="c321">
                      二者分母均彻底剥离了天生个体差异噪声，检验力大幅飙升！
                    </td>
                  </tr>

                  <tr className={isDark ? 'c315' : 'c316'}>
                    <td className="c317">两个及以上自变量交叉</td>
                    <td className="c322">
                      t 检验无法直接处理多变量交互
                    </td>
                    <td className="c311">
                      <div className="c320">双因素 ANOVA</div>
                      <div className="c318"><MathView math="F_{A\times B} = \frac{MS_{A\times B}}{MS_{处理内}}" /></div>
                      <div className="c319">检验主效应与交互作用 (非平行线)</div>
                    </td>
                    <td className="c321">
                      共享同一个基底分母 MS_处理内，完美解耦交互变异。
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Grand Convergence Callout */}
          <div
            className={`c291 ${
              isDark
                ? 'c323'
                : 'c324'
            }`}
          >
            <div className="c325">
              <CheckCircle2 className="c212" />
              <span>终极大统一定理：F = t²</span>
            </div>
            <p className="c326">
              若只有两组条件（k=2），单因素方差分析与独立样本 t 检验算出的结果是完全绝对一致的。
              t 统计量是 1 维均值差异向量，F 是 2 维方差能量平方；两者的临界值与显著性完全一一对应（例如 t=2.00 对应 F=4.00）。
              从这里可以看出，全书的 t 检验与方差分析并不是两套孤立知识，而是同一种统计逻辑在不同维度上的投影。
              z / t / F 属连续变量的均值族，χ² 属类别频数族；四者的分母分别是标准误、误差均方、期望频数，但都共享「差异 / 基准」的信噪比结构。
            </p>
          </div>
        </div>

        {/* Footer */}
        <div
          className={`c327 ${
            isDark ? 'c11' : 'c134'
          }`}
        >
          <button
            onClick={onClose}
            className={`c328 ${
              isDark
                ? 'c329'
                : 'c330'
            }`}
          >
            进入无限画布探索
          </button>
        </div>
      </div>
    </div>
  );
};
