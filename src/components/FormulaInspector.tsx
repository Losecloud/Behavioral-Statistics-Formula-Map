import React, { useState } from 'react';
import { StatNode } from '../types/stats';
import { MathView, RichText, nameToRichText } from './MathView';
import { AdaptiveMathView } from './AdaptiveMathView';
import { IllustrationPanel } from './IllustrationPanel';
import { X, ArrowRight, Layers, Lightbulb, AlertTriangle, Calculator } from 'lucide-react';

interface FormulaInspectorProps {
  node: StatNode | null;
  allNodes: StatNode[];
  onSelectNode: (nodeId: string) => void;
  onClose: () => void;
  theme: 'dark' | 'light';
}

export const FormulaInspector: React.FC<FormulaInspectorProps> = ({
  node,
  allNodes,
  onSelectNode,
  onClose,
  theme,
}) => {
  const isDark = theme === 'dark';

  // Live calculation sandbox state
  const [sampleN, setSampleN] = useState<number>(30);
  const [ssValue, setSsValue] = useState<number>(120);
  const [diffM, setDiffM] = useState<number>(4.5);

  if (!node) return null;

  // Resolve upstream parent nodes
  const upstreamNodes = node.upstreamIds
    .map(id => allNodes.find(n => n.id === id))
    .filter((n): n is StatNode => Boolean(n));

  // Resolve downstream child nodes
  const downstreamNodes = node.downstreamIds
    .map(id => allNodes.find(n => n.id === id))
    .filter((n): n is StatNode => Boolean(n));

  // Live simulation calculated values
  const simulatedS2 = sampleN > 1 ? ssValue / (sampleN - 1) : 0;
  const simulatedSM = Math.sqrt(simulatedS2 / sampleN);
  const simulatedT = simulatedSM > 0 ? diffM / simulatedSM : 0;
  const simulatedF = simulatedT * simulatedT;
  const simulatedR2 = (simulatedT * simulatedT) / (simulatedT * simulatedT + (sampleN - 1));

  return (
    <div
      className={`c7 ${
        isDark
          ? 'c8'
          : 'c9'
      }`}
    >
      {/* Header */}
      <div
        className={`c10 ${
          isDark
            ? 'c11'
            : 'c12'
        }`}
      >
        <div className="c13">
          <div
            className={`c14 ${
              isDark ? 'c15' : 'c16'
            }`}
          >
            <span>{node.chapter}</span>
            <span className="c17" aria-hidden="true">·</span>
            <span className={isDark ? 'c18' : 'c19'}>
              {node.clusterName}
            </span>
          </div>
          <h2
            className={`c20 ${
              isDark ? 'c21' : 'c22'
            }`}
          >
            <RichText text={nameToRichText(node.name)} />
          </h2>
        </div>
        <button
          onClick={onClose}
          className={`c23 ${
            isDark
              ? 'c24'
              : 'c25'
          }`}
          aria-label="关闭"
        >
          <X className="c26" />
        </button>
      </div>

      {/* Scrollable Content Body */}
      <div className="c27 space-y-5">
        {/* Core LaTeX Equation Showcase */}
        <div
          className={`c28 ${
            isDark
              ? 'c29'
              : 'bg-slate-50 border-slate-200 text-slate-900'
          }`}
        >
          <div className={`c31 ${isDark ? '' : 'text-slate-500'}`}>公式 LaTeX 表达</div>
          <div className="c32">
            <AdaptiveMathView
              math={node.latex}
              block
              className={`font-serif leading-relaxed ${
                isDark ? 'text-sky-300' : 'text-sky-700'
              } ${
                node.latex.length > 55
                  ? 'c34'
                  : node.latex.length > 30
                  ? 'c35'
                  : 'c36'
              }`}
            />
          </div>
          {node.altFormula && (
            <div
              className={`c37 flex-col ${
                isDark ? 'c38' : 'border-slate-200 text-slate-500'
              }`}
            >
              <span className={isDark ? 'c40' : 'text-slate-500 font-mono'}>变体 / 伴生式:</span>
              <div className="flex flex-col items-center gap-1 mt-1">
                {(Array.isArray(node.altFormula) ? node.altFormula : [node.altFormula]).map(
                  (formula, idx) => (
                    <MathView
                      key={idx}
                      math={formula}
                      className={isDark ? 'text-amber-300' : 'text-amber-600'}
                    />
                  )
                )}
              </div>
            </div>
          )}
        </div>

        {/* 概念讲解：以中文叙述补充公式的适用场景与判读方式 */}
        {node.summary && (
          <div
            className={`text-[13px] leading-7 whitespace-pre-line ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            <RichText text={node.summary} />
          </div>
        )}

        {/* Illustration Loader */}
        <IllustrationPanel key={node.id} nodeId={node.id} isDark={isDark} />

        {/* Structural Anatomy: Signal vs Noise vs df */}
        <div className="space-y-3">
          <div
            className={`c56 ${
              isDark ? 'c54' : 'c55'
            }`}
          >
            <Layers className="c57" />
            <span>结构解剖</span>
          </div>

          <div className="c58">
            {node.decomposition?.signal && (
              <div
                className={`c59 ${
                  isDark
                    ? 'c73'
                    : 'c74'
                }`}
              >
                <div
                  className={`c62 ${
                    isDark ? 'c46' : 'c47'
                  }`}
                >
                  <span>信号项（分子）</span>
                </div>
                <div>
                  <MathView math={node.decomposition.signal} />
                </div>
              </div>
            )}

            {node.decomposition?.noise && (
              <div
                className={`c59 ${
                  isDark
                    ? 'c73'
                    : 'c74'
                }`}
              >
                <div
                  className={`c62 ${
                    isDark ? 'c66' : 'c67'
                  }`}
                >
                  <span>噪声基底（分母）</span>
                </div>
                <div>
                  <MathView math={node.decomposition.noise} />
                </div>
              </div>
            )}

            {node.decomposition?.dfExpression && (
              <div
                className={`c59 ${
                  isDark
                    ? 'c73'
                    : 'c74'
                }`}
              >
                <div
                  className={`c62 ${
                    isDark ? 'c70' : 'c71'
                  }`}
                >
                  <span>自由度约束 (df)</span>
                </div>
                <div className="c72">
                  <MathView math={node.decomposition.dfExpression} />
                </div>
              </div>
            )}

            {node.decomposition?.sourceOrigin && (
              <div
                className={`c59 ${
                  isDark
                    ? 'c73'
                    : 'c74'
                }`}
              >
                <div
                  className={`c75 ${
                    isDark ? 'c76' : 'c77'
                  }`}
                >
                  终极底层来源
                </div>
                <div>
                  <MathView math={node.decomposition.sourceOrigin} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Core Theoretical Insight */}
        {node.decomposition?.keyInsight && (
          <div
            className={`c78 ${
              isDark
                ? 'c73'
                : 'c74'
            }`}
          >
            <div
              className={`c81 ${
                isDark ? 'c82' : 'c83'
              }`}
            >
              <Lightbulb className="c84" />
              <span>核心精要心法</span>
            </div>
            <div>
              <MathView math={node.decomposition.keyInsight} />
            </div>
          </div>
        )}

        {/* Upstream Lineage (公式溯源) */}
        <div className="space-y-2">
          <div
            className={`c85 ${
              isDark ? 'c54' : 'c55'
            }`}
          >
            <span>公式源头（上游来源）</span>
            <span className="c86">点击可定位跳转溯源</span>
          </div>
          {upstreamNodes.length === 0 ? (
            <div
              className={`c87 ${
                isDark
                  ? 'c88'
                  : 'c89'
              }`}
            >
              底层基石变量，无更上游公式
            </div>
          ) : (
            <div className="space-y-1.5">
              {upstreamNodes.map(up => (
                <button
                  key={up.id}
                  onClick={() => onSelectNode(up.id)}
                  className={`c90 group ${
                    isDark
                      ? 'c91'
                      : 'c92'
                  }`}
                >
                  <div className="c93">
                    <span
                      className={`c94 ${
                        isDark
                          ? 'c95'
                          : 'c96'
                      }`}
                    >
                      {up.name}
                    </span>
                    <span
                      className={`c97 ${
                        isDark ? 'c15' : 'c16'
                      }`}
                    >
                      <MathView math={up.latex} />
                    </span>
                  </div>
                  <ArrowRight
                    className={`c98 ${
                      isDark ? 'c99' : 'c100'
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Downstream Derivative (下游推演) */}
        {downstreamNodes.length > 0 && (
          <div className="space-y-2">
            <div
              className={`c101 ${
                isDark ? 'c54' : 'c55'
              }`}
            >
              衍生推演（下游公式）
            </div>
            <div className="space-y-1.5">
              {downstreamNodes.map(down => (
                <button
                  key={down.id}
                  onClick={() => onSelectNode(down.id)}
                  className={`c102 group ${
                    isDark
                      ? 'c103'
                      : 'c104'
                  }`}
                >
                  <span
                    className={`c94 ${
                      isDark
                        ? 'c105'
                        : 'c106'
                    }`}
                  >
                    {down.name}
                  </span>
                  <ArrowRight
                    className={`c107 ${
                      isDark ? 'c108' : 'c109'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Interactive Live Formula Calculator */}
        <div
          className={`c110 space-y-3 ${
            isDark
              ? 'c111'
              : 'c112'
          }`}
        >
          <div className="c113">
            <Calculator className="c114" />
            <span>实时数据动态推演沙盒</span>
          </div>
          <div
            className={`c115 ${
              isDark ? 'c15' : 'c16'
            }`}
          >
            调节底层变量，观察方差、标准误与统计量的连锁演变：
          </div>

          <div className="c116 space-y-2">
            <div className="c117">
              <span>样本量 n: {sampleN}</span>
              <input
                type="range"
                min="5"
                max="100"
                value={sampleN}
                onChange={e => setSampleN(Number(e.target.value))}
                className="c118"
              />
            </div>
            <div className="c117">
              <span>离均差平方和 SS: {ssValue}</span>
              <input
                type="range"
                min="20"
                max="500"
                value={ssValue}
                onChange={e => setSsValue(Number(e.target.value))}
                className="c118"
              />
            </div>
            <div className="c117">
              <span>观测均值差 (M - μ): {diffM}</span>
              <input
                type="range"
                min="0.5"
                max="15"
                step="0.5"
                value={diffM}
                onChange={e => setDiffM(Number(e.target.value))}
                className="c118"
              />
            </div>
          </div>

          <div className="c119">
            <div
              className={`c120 ${
                isDark
                  ? 'c121'
                  : 'c122'
              }`}
            >
              <div className="c123">样本方差 s² = SS/df</div>
              <div className="c124">{simulatedS2.toFixed(2)}</div>
            </div>
            <div
              className={`c120 ${
                isDark
                  ? 'c121'
                  : 'c122'
              }`}
            >
              <div className="c123">估计标准误 SM = s/√n</div>
              <div className="c125">{simulatedSM.toFixed(3)}</div>
            </div>
            <div
              className={`c120 ${
                isDark
                  ? 'c121'
                  : 'c122'
              }`}
            >
              <div className="c123">t 统计量 (信噪比)</div>
              <div className="c126">{simulatedT.toFixed(3)}</div>
            </div>
            <div
              className={`c120 ${
                isDark
                  ? 'c121'
                  : 'c122'
              }`}
            >
              <div className="c123">等价 ANOVA F = t²</div>
              <div className="c127">{simulatedF.toFixed(3)}</div>
            </div>
          </div>
          <div className="c128">
            效应量解释百分比 r² = {(simulatedR2 * 100).toFixed(1)}%
          </div>
        </div>

        {/* Exam Pitfall Callout */}
        {node.examPitfall && (
          <div
            className={`c78 ${
              isDark
                ? 'c129'
                : 'c130'
            }`}
          >
            <div
              className={`c81 ${
                isDark ? 'c66' : 'c131'
              }`}
            >
              <AlertTriangle className="c132" />
              <span>考研/应用高频陷阱</span>
            </div>
            <div>
              <RichText text={node.examPitfall} />
            </div>
          </div>
        )}
      </div>

      {/* Footer Drawer Action */}
      <div
        className={`c133 ${
          isDark
            ? 'c11'
            : 'c134'
        }`}
      >
        <span className="c135">ID: {node.id}</span>
        <button
          onClick={onClose}
          className={`c136 ${
            isDark
              ? 'c137'
              : 'c138'
          }`}
        >
          返回画布
        </button>
      </div>
    </div>
  );
};
