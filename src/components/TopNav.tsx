import React from 'react';
import { GitBranch, BookOpen, Table, FileText, Sun, Moon, GraduationCap, Pencil, Save, Eye, EyeOff, Download } from 'lucide-react';

interface TopNavProps {
  currentView: 'canvas' | 'appendix' | 'table' | 'practice';
  onChangeView: (view: 'canvas' | 'appendix' | 'table' | 'practice') => void;
  onOpenQuickGuide: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  isEditMode: boolean;
  onToggleEditMode: () => void;
  reciteMode: boolean;
  onToggleReciteMode: () => void;
  onExportIllustrations: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  currentView,
  onChangeView,
  onOpenQuickGuide,
  theme,
  onToggleTheme,
  isEditMode,
  onToggleEditMode,
  reciteMode,
  onToggleReciteMode,
  onExportIllustrations,
}) => {
  const isDark = theme === 'dark';

  return (
    <header
      className={`c410 ${
        isDark
          ? 'c411'
          : 'c412'
      }`}
    >
      {/* Zone 1: Brand Wordmark (Single text element) */}
      <div className="c413">
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            onChangeView('canvas');
          }}
          className={`c414 ${
            isDark ? 'c168' : 'c22'
          }`}
        >
          行为科学统计精要 · 公式源流图
        </a>
      </div>

      {/* Zone 2: Concise navigation links with active state indicator */}
      <nav
        className={`c415 ${
          isDark ? 'c15' : 'c399'
        }`}
      >
        <button
          onClick={() => onChangeView('canvas')}
          className={`c416 ${
            currentView === 'canvas'
              ? isDark
                ? 'c417'
                : 'c418'
              : isDark
              ? 'c419'
              : 'c420'
          }`}
        >
          <GitBranch className="c218" />
          <span>无限画布拓扑</span>
        </button>

        <button
          onClick={() => onChangeView('practice')}
          className={`c416 ${
            currentView === 'practice'
              ? isDark
                ? 'c417'
                : 'c418'
              : isDark
              ? 'c419'
              : 'c420'
          }`}
        >
          <GraduationCap className="c218" />
          <span>随机抽题练习</span>
        </button>

        <button
          onClick={() => onChangeView('appendix')}
          className={`c416 ${
            currentView === 'appendix'
              ? isDark
                ? 'c417'
                : 'c418'
              : isDark
              ? 'c419'
              : 'c420'
          }`}
        >
          <Table className="c218" />
          <span>附录数值表</span>
        </button>

        <button
          onClick={() => onChangeView('table')}
          className={`c416 ${
            currentView === 'table'
              ? isDark
                ? 'c417'
                : 'c418'
              : isDark
              ? 'c419'
              : 'c420'
          }`}
        >
          <BookOpen className="c218" />
          <span>15章全书公式速查</span>
        </button>
      </nav>

      {/* Zone 3: 1 Primary Action + Theme Toggle */}
      <div className="c413 justify-end">
        <button
          onClick={onOpenQuickGuide}
          className={`c421 ${
            isDark
              ? 'c329'
              : 'c330'
          }`}
        >
          <FileText className="c218" />
          <span>万能公式母式导引</span>
        </button>

        {/* 背诵模式：遮住所有卡片公式，点中卡片才显示该卡公式 */}
        {currentView === 'canvas' && (
          <button
            onClick={onToggleReciteMode}
            title={reciteMode ? '退出背诵模式：显示全部公式' : '进入背诵模式：遮盖所有卡片公式'}
            className={`c421 border ${
              reciteMode
                ? isDark
                  ? 'bg-amber-500/15 border-amber-500/60 text-amber-300 hover:bg-amber-500/25'
                  : 'bg-amber-50 border-amber-500/50 text-amber-700 hover:bg-amber-100'
                : isDark
                ? 'bg-[#1b1e27] border-[#2b2f3a] text-zinc-300 hover:bg-[#22262f]'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {reciteMode ? <EyeOff className="c218" /> : <Eye className="c218" />}
            <span>背诵</span>
          </button>
        )}

        {/* 编辑 / 保存：编辑模式下可拖动卡片，保存后写入本地存储 */}
        {currentView === 'canvas' && (
          <button
            onClick={onToggleEditMode}
            title={isEditMode ? '保存卡片新位置并退出编辑' : '进入编辑模式：拖动卡片调整位置'}
            className={`c421 border ${
              isEditMode
                ? isDark
                  ? 'bg-emerald-500/15 border-emerald-500/60 text-emerald-300 hover:bg-emerald-500/25'
                  : 'bg-emerald-50 border-emerald-500/50 text-emerald-700 hover:bg-emerald-100'
                : isDark
                ? 'bg-[#1b1e27] border-[#2b2f3a] text-zinc-300 hover:bg-[#22262f]'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {isEditMode ? <Save className="c218" /> : <Pencil className="c218" />}
            <span>{isEditMode ? '保存' : '编辑'}</span>
          </button>
        )}

        {/* 一键导出：把全部卡片插图写入 data/images 并更新 canvas-topology.json（Ctrl+S 同效） */}
        <button
          onClick={onExportIllustrations}
          title="一键导出全部卡片插图到 data/images 并更新 canvas-topology.json，上传后线上也能查看"
          className={`c421 border ${
            isDark
              ? 'bg-[#1b1e27] border-[#2b2f3a] text-zinc-300 hover:bg-[#22262f]'
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Download className="c218" />
          <span>导出插图</span>
        </button>

        {/* Day / Night Theme Toggle Switcher */}
        <button
          onClick={onToggleTheme}
          title={isDark ? '切换至日间明亮模式 (Light Mode)' : '切换至夜间极简模式 (Dark Mode)'}
          className={`c422 ${
            isDark
              ? 'c423'
              : 'c424'
          }`}
          aria-label="切换昼夜模式"
        >
          {isDark ? <Sun className="c212" /> : <Moon className="c212" />}
        </button>
      </div>
    </header>
  );
};
