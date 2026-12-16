import React, { useState } from 'react';
import { STATS_NODES } from '../data/statsMapData';
import { MathView, RichText } from './MathView';
import { Search, ExternalLink } from 'lucide-react';

interface TableViewProps {
  onSelectNodeAndSwitchToCanvas: (nodeId: string) => void;
  theme: 'dark' | 'light';
}

export const TableView: React.FC<TableViewProps> = ({ onSelectNodeAndSwitchToCanvas, theme }) => {
  const [filterQuery, setFilterQuery] = useState('');
  const [clusterFilter, setClusterFilter] = useState<string>('all');
  const isDark = theme === 'dark';

  const filteredNodes = STATS_NODES.filter(n => {
    const matchesSearch =
      n.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
      n.chapter.toLowerCase().includes(filterQuery.toLowerCase()) ||
      n.latex.toLowerCase().includes(filterQuery.toLowerCase()) ||
      n.summary.toLowerCase().includes(filterQuery.toLowerCase());
    const matchesCluster = clusterFilter === 'all' || n.cluster === clusterFilter;
    return matchesSearch && matchesCluster;
  });

  return (
    <div
      className={`c238 ${
        isDark ? 'c2' : 'c368'
      }`}
    >
      {/* Top Filter Bar */}
      <div
        className={`c369 ${
          isDark
            ? 'c241'
            : 'c122'
        }`}
      >
        <div>
          <h1 className="c370">
            《行为科学统计精要》全书公式与符号速查表
          </h1>
          <p className={`c284 ${isDark ? 'c15' : 'c16'}`}>
            涵盖全书 15 个章节与附录的所有核心公式。点击任意行可跳转至无限画布并展开公式解剖台。
          </p>
        </div>

        <div className="c371">
          <div className="c333">
            <Search
              className={`c372 ${
                isDark ? 'c15' : 'c203'
              }`}
            />
            <input
              type="text"
              placeholder="快速过滤公式或概念..."
              value={filterQuery}
              onChange={e => setFilterQuery(e.target.value)}
              className={`c373 ${
                isDark
                  ? 'c374'
                  : 'c375'
              }`}
            />
          </div>

          <select
            value={clusterFilter}
            onChange={e => setClusterFilter(e.target.value)}
            className={`c376 ${
              isDark
                ? 'c377'
                : 'c378'
            }`}
          >
            <option value="all">所有章节分类</option>
            <option value="foundation">描述统计基石 (Ch 1-4)</option>
            <option value="sampling">概率抽样枢纽 (Ch 5-7)</option>
            <option value="paradigm">假设检验总纲 (Ch 8)</option>
            <option value="t_branch">t 检验进阶分支 (Ch 9-11)</option>
            <option value="anova_branch">方差分析 ANOVA 分支 (Ch 12-13)</option>
            <option value="convergence">两线大统一 (F = t²)</option>
            <option value="relation_chi">相关回归与卡方 (Ch 14-15)</option>
          </select>
        </div>
      </div>

      {/* Main Table：滚动容器不带内边距 + 外层 overflow:clip，表头才能贴顶冻结 */}
      <div className="flex-1 overflow-auto table-scroll">
        <div className="p-6">
        <div
          className={`c380 ${
            isDark
              ? 'c381'
              : 'c122'
          }`}
          style={{ overflow: 'clip' }}
        >
          <table className="c382">
            <thead className="sticky top-0 z-10">
              <tr
                className={`c383 ${
                  isDark
                    ? 'c384'
                    : 'c74'
                }`}
              >
                <th className={`c385 ${isDark ? 'c384' : 'c74'}`}>所属章节</th>
                <th className={`c386 ${isDark ? 'c384' : 'c74'}`}>统计量 / 概念名</th>
                <th className={`c387 ${isDark ? 'c384' : 'c74'}`}>LaTeX 标准公式</th>
                <th className={`c388 ${isDark ? 'c384' : 'c74'}`}>信噪比结构构成</th>
                <th className={`c389 ${isDark ? 'c384' : 'c74'}`}>精要介绍与考研考点</th>
                <th className={`c390 ${isDark ? 'c384' : 'c74'}`}>画布溯源</th>
              </tr>
            </thead>
            <tbody
              className={`divide-y ${
                isDark ? 'c76 divide-[#1e212b]' : 'c77 divide-slate-100'
              }`}
            >
              {filteredNodes.map(node => (
                <tr
                  key={node.id}
                  className={`c391 group ${
                    isDark
                      ? 'c392'
                      : 'c393'
                  }`}
                  onClick={() => onSelectNodeAndSwitchToCanvas(node.id)}
                >
                  <td
                    className={`c394 ${
                      isDark ? 'c15' : 'c16'
                    }`}
                  >
                    {node.chapter}
                  </td>
                  <td className="c395">
                    {node.name}
                  </td>
                  <td
                    className={`c396 ${
                      isDark ? 'c46' : 'c397'
                    }`}
                  >
                    <MathView math={node.latex} />
                  </td>
                  <td
                    className={`c398 ${
                      isDark ? 'c15' : 'c399'
                    }`}
                  >
                    {node.decomposition?.signal && (
                      <div className="c400">
                        <span className="c18">分:</span> <MathView math={node.decomposition.signal} />
                      </div>
                    )}
                    {node.decomposition?.noise && (
                      <div className="c400">
                        <span className="c401">母:</span> <MathView math={node.decomposition.noise} />
                      </div>
                    )}
                    {node.inputExplanations && node.inputExplanations.length > 0 && (
                      <div className="c402 space-y-0.5">
                        {node.inputExplanations.slice(0, 2).map((exp, idx) => (
                          <div key={idx} className="c400">
                            <span className="c403"><MathView math={exp.symbol} /></span>: <RichText text={exp.label} />
                          </div>
                        ))}
                      </div>
                    )}
                  </td>
                  <td
                    className={`c404 ${
                      isDark ? 'c54' : 'c399'
                    }`}
                  >
                    <p><RichText text={node.summary} /></p>
                    {node.examPitfall && (
                      <p
                        className={`c405 ${
                          isDark ? 'c66' : 'c406'
                        }`}
                      >
                        提示: <RichText text={node.examPitfall} />
                      </p>
                    )}
                  </td>
                  <td className="c407">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectNodeAndSwitchToCanvas(node.id);
                      }}
                      className={`c23 ${
                        isDark
                          ? 'c408'
                          : 'c409'
                      }`}
                      title="在无线画布中定位溯源"
                    >
                      <ExternalLink className="c212" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </div>
      </div>
    </div>
  );
};
