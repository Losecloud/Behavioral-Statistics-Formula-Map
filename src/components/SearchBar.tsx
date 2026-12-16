import React, { useState, useMemo } from 'react';
import { StatNode } from '../types/stats';
import { MathView } from './MathView';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  nodes: StatNode[];
  onSelectNode: (nodeId: string) => void;
  activeChapter: string | null;
  onFilterChapter: (chapterId: string | null) => void;
  theme: 'dark' | 'light';
}

// 顶部章节快捷按钮：15 章 + Ex 数据挖掘
const CHAPTER_TABS: { key: string; label: string; full: string }[] = [
  { key: '01', label: '01', full: '01 统计学入门' },
  { key: '02', label: '02', full: '02 频数分布' },
  { key: '03', label: '03', full: '03 集中趋势的测量' },
  { key: '04', label: '04', full: '04 变异性' },
  { key: '05', label: '05', full: '05 z 分数' },
  { key: '06', label: '06', full: '06 概率和正态分布' },
  { key: '07', label: '07', full: '07 样本均值的分布' },
  { key: '08', label: '08', full: '08 假设检验介绍' },
  { key: '09', label: '09', full: '09 t 检验介绍' },
  { key: '10', label: '10', full: '10 两个独立样本 t 检验' },
  { key: '11', label: '11', full: '11 两个相关样本 t 检验' },
  { key: '12', label: '12', full: '12 方差分析介绍' },
  { key: '13', label: '13', full: '13 重复测量和双因素方差分析' },
  { key: '14', label: '14', full: '14 相关' },
  { key: '15', label: '15', full: '15 卡方检验' },
];

export const SearchBar: React.FC<SearchBarProps> = ({
  nodes,
  onSelectNode,
  activeChapter,
  onFilterChapter,
  theme,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const isDark = theme === 'dark';

  // Filter nodes matching query
  const searchResults = useMemo(() => {
    if (!searchTerm.trim()) return [];
    const q = searchTerm.toLowerCase();
    const hit = (text?: string) => Boolean(text && text.toLowerCase().includes(q));
    return nodes.filter(n => {
      const alt = n.altFormula
        ? (Array.isArray(n.altFormula) ? n.altFormula : [n.altFormula])
        : [];
      return (
        hit(n.name) ||
        hit(n.chapter) ||
        hit(n.latex) ||
        hit(n.summary) ||
        hit(n.examPitfall) ||
        (n.aliases || []).some(hit) ||
        alt.some(hit)
      );
    }).slice(0, 8);
  }, [nodes, searchTerm]);

  return (
    <div className="c331">
      {/* Search Input Bar */}
      <div className="c332">
        <div className="c333">
          <Search
            className={`c334 ${
              isDark ? 'c15' : 'c203'
            }`}
          />
          <input
            type="text"
            placeholder="搜索全书公式、统计量、符号..."
            value={searchTerm}
            onChange={e => {
              setSearchTerm(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            className={`c335 ${
              isDark
                ? 'c336'
                : 'c337'
            }`}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className={`c338 ${
                isDark ? 'c339' : 'c340'
              }`}
            >
              <X className="c341" />
            </button>
          )}
        </div>

        {/* Instant Search Results Dropdown */}
        {isOpen && searchResults.length > 0 && (
          <div
            className={`c342 ${
              isDark
                ? 'c343'
                : 'c122'
            }`}
          >
            <div
              className={`c344 ${
                isDark ? 'c345' : 'c346'
              }`}
            >
              找到 {searchResults.length} 个相关公式节点
            </div>
            <div className="c347">
              {searchResults.map(result => (
                <button
                  key={result.id}
                  onClick={() => {
                    onSelectNode(result.id);
                    setIsOpen(false);
                  }}
                  className={`c348 group ${
                    isDark
                      ? 'c349'
                      : 'c350'
                  }`}
                >
                  <div className="c93">
                    <span
                      className={`c94 ${
                        isDark
                          ? 'c351'
                          : 'c352'
                      }`}
                    >
                      {result.name}
                    </span>
                    <span
                      className={`c353 ${
                        isDark ? 'c15' : 'c16'
                      }`}
                    >
                      {result.chapter} · {result.clusterName}
                    </span>
                  </div>
                  <div
                    className={`c354 ${
                      isDark ? 'c54' : 'c55'
                    }`}
                  >
                    <MathView math={result.latex} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Chapter Navigation Quick Tabs: Placed at same vertical height, fully visible with no horizontal scrollbar */}
      <div
        className={`c355 ${
          isDark
            ? 'c356'
            : 'c223'
        }`}
      >
        <button
          onClick={() => onFilterChapter(null)}
          className={`c357 ${
            activeChapter === null
              ? isDark
                ? 'c358'
                : 'c359'
              : isDark
              ? 'c360'
              : 'c361'
          }`}
        >
          全部章节 (全书)
        </button>

        {CHAPTER_TABS.map(tab => {
          const isActive = activeChapter === tab.key;
          const chapterName = tab.key === 'ex' ? '数据挖掘' : tab.full.replace(/^\d+\s+/, '');
          return (
            <button
              key={tab.key}
              title={tab.full}
              aria-label={tab.full}
              onClick={() => onFilterChapter(isActive ? null : tab.key)}
              className={`c357 ${
                isActive
                  ? isDark
                    ? 'c358'
                    : 'c359'
                  : isDark
                  ? 'c360'
                  : 'c361'
              }`}
            >
              <span>{tab.key === 'ex' ? 'Ex' : tab.key}</span>
              <span className={`chapter-tab-name ${isActive ? 'is-open' : ''}`}>
                &nbsp;{chapterName}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
