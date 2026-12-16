import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { TopNav } from './components/TopNav';
import { InfiniteCanvas } from './components/InfiniteCanvas';
import { FormulaInspector } from './components/FormulaInspector';
import { AppendixTablesView } from './components/AppendixTablesView';
import { PracticeView } from './components/PracticeView';
import { TableView } from './components/TableView';
import { SearchBar } from './components/SearchBar';
import { QuickGuideModal } from './components/QuickGuideModal';
import { STATS_NODES, STATS_EDGES } from './data/statsMapData';
import { saveCanvasTopology } from './utils/saveTopology';

const THEME_STORAGE_KEY = 'app_stats_theme_manual';
const NODE_POS_STORAGE_KEY = 'stats-formula-map:node-positions:v1';

interface NodePosition {
  x: number;
  y: number;
}

// 编辑模式下拖拽卡片产生的坐标覆盖，按节点 id 记录；未记录过的节点沿用数据文件里的原始坐标
const readSavedNodePositions = (): Record<string, NodePosition> => {
  try {
    const raw = localStorage.getItem(NODE_POS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, NodePosition>;
    const result: Record<string, NodePosition> = {};
    Object.entries(parsed || {}).forEach(([id, pos]) => {
      if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) {
        result[id] = { x: pos.x, y: pos.y };
      }
    });
    return result;
  } catch {
    return {};
  }
};

// 系统/浏览器配色偏好
const getSystemTheme = (): 'dark' | 'light' =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark';

// 仅在用户手动切换过主题后才读取本地偏好，其余情况跟随系统
const getManualTheme = (): 'dark' | 'light' | null => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' || saved === 'dark' ? saved : null;
  } catch {
    return null;
  }
};

export default function App() {
  const [currentView, setCurrentView] = useState<'canvas' | 'appendix' | 'table' | 'practice'>('canvas');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [activeChapterFilter, setActiveChapterFilter] = useState<string | null>(null);
  const [isQuickGuideOpen, setIsQuickGuideOpen] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const saveBusyRef = useRef(false);
  const saveNoticeTimerRef = useRef<number | null>(null);

  // 卡片位置编辑：编辑模式下可拖拽卡片，保存后写入本地存储，刷新仍生效
  const [isEditMode, setIsEditMode] = useState(false);
  const [nodePositions, setNodePositions] = useState<Record<string, NodePosition>>(readSavedNodePositions);

  // 背诵模式：遮住所有卡片的公式区，选中某张卡后才显示该卡公式
  const [reciteMode, setReciteMode] = useState(false);

  // Global day/night theme state（默认跟随系统/浏览器配色偏好）
  const [theme, setTheme] = useState<'dark' | 'light'>(() => getManualTheme() ?? getSystemTheme());
  const hasManualThemeRef = useRef<boolean>(getManualTheme() !== null);

  useEffect(() => {
    if (hasManualThemeRef.current) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch {
        // ignore
      }
    }
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  // 未手动切换主题时，实时跟随系统深浅色切换
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
    const handleChange = (event: MediaQueryListEvent) => {
      if (!hasManualThemeRef.current) {
        setTheme(event.matches ? 'light' : 'dark');
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const toggleTheme = () => {
    hasManualThemeRef.current = true;
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Ctrl/Cmd + S：导出画布拓扑与插图配置
  const handleSaveTopology = useCallback(async () => {
    if (saveBusyRef.current) return;
    saveBusyRef.current = true;
    try {
      const result = await saveCanvasTopology();
      if (result.mode === 'cancelled') return;
      setSaveNotice(result.message);
      if (saveNoticeTimerRef.current) window.clearTimeout(saveNoticeTimerRef.current);
      saveNoticeTimerRef.current = window.setTimeout(() => setSaveNotice(''), 3600);
    } catch {
      setSaveNotice('保存失败，请重试');
    } finally {
      saveBusyRef.current = false;
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        void handleSaveTopology();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (saveNoticeTimerRef.current) window.clearTimeout(saveNoticeTimerRef.current);
    };
  }, [handleSaveTopology]);

  const selectedNode = STATS_NODES.find(n => n.id === selectedNodeId) || null;

  const handleSelectNodeFromAnywhere = (nodeId: string) => {
    setActiveChapterFilter(null);
    setSelectedNodeId(nodeId);
    if (currentView !== 'canvas') {
      setCurrentView('canvas');
    }
  };

  // 章节筛选为排他浏览模式：切换章节时取消当前卡片选中
  const handleFilterChapter = (chapter: string | null) => {
    setActiveChapterFilter(chapter);
    setSelectedNodeId(null);
  };

  // 应用拖拽保存的坐标覆盖（只影响画布，不影响速查表等文本视图）
  const canvasNodes = useMemo(
    () =>
      STATS_NODES.map(node => {
        const pos = nodePositions[node.id];
        return pos ? { ...node, x: pos.x, y: pos.y } : node;
      }),
    [nodePositions]
  );

  const handleMoveNode = useCallback((nodeId: string, x: number, y: number) => {
    setNodePositions(prev => ({ ...prev, [nodeId]: { x, y } }));
  }, []);

  // 编辑 ↔ 保存：进入编辑清空选中，便于拖动；保存时写入本地存储并退出
  const handleToggleEditMode = () => {
    if (!isEditMode) {
      setSelectedNodeId(null);
      setIsEditMode(true);
      return;
    }
    try {
      localStorage.setItem(NODE_POS_STORAGE_KEY, JSON.stringify(nodePositions));
      setSaveNotice('卡片位置已保存');
    } catch {
      setSaveNotice('保存失败，请重试');
    }
    if (saveNoticeTimerRef.current) window.clearTimeout(saveNoticeTimerRef.current);
    saveNoticeTimerRef.current = window.setTimeout(() => setSaveNotice(''), 2600);
    setIsEditMode(false);
  };

  const isDark = theme === 'dark';

  return (
    <div
      className={`c1 ${
        isDark ? 'c2' : 'c3'
      }`}
    >
      {/* Top Bar with day/night switcher */}
      <TopNav
        currentView={currentView}
        onChangeView={setCurrentView}
        onOpenQuickGuide={() => setIsQuickGuideOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
        isEditMode={isEditMode}
        onToggleEditMode={handleToggleEditMode}
        reciteMode={reciteMode}
        onToggleReciteMode={() => setReciteMode(prev => !prev)}
        onExportIllustrations={() => void handleSaveTopology()}
      />

      {/* Main Workspace Area */}
      <main className="c4">
        {currentView === 'canvas' && (
          <>
            {/* Search and Chapter Filter Overlay */}
            <SearchBar
              nodes={STATS_NODES}
              onSelectNode={handleSelectNodeFromAnywhere}
              activeChapter={activeChapterFilter}
              onFilterChapter={handleFilterChapter}
              theme={theme}
            />

            {/* Infinite Zoomable & Pannable Canvas */}
            <InfiniteCanvas
              nodes={canvasNodes}
              edges={STATS_EDGES}
              selectedNodeId={selectedNodeId}
              onSelectNode={setSelectedNodeId}
              activeChapterFilter={activeChapterFilter}
              theme={theme}
              isEditMode={isEditMode}
              onMoveNode={handleMoveNode}
              reciteMode={reciteMode}
            />

            {/* Formula Anatomy Inspector Drawer (Adaptive Dark & Light Theme) */}
            <FormulaInspector
              node={selectedNode}
              allNodes={STATS_NODES}
              onSelectNode={setSelectedNodeId}
              onClose={() => setSelectedNodeId(null)}
              theme={theme}
            />
          </>
        )}

        {currentView === 'appendix' && <AppendixTablesView theme={theme} />}

        {currentView === 'practice' && <PracticeView theme={theme} />}

        {currentView === 'table' && (
          <TableView
            onSelectNodeAndSwitchToCanvas={handleSelectNodeFromAnywhere}
            theme={theme}
          />
        )}
      </main>

      {/* Quick Guide & Grand Unification Paradigm Modal */}
      <QuickGuideModal
        isOpen={isQuickGuideOpen}
        onClose={() => setIsQuickGuideOpen(false)}
        onSelectFormula={handleSelectNodeFromAnywhere}
        theme={theme}
      />

      {saveNotice && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-lg border border-white/10 bg-slate-900/90 px-4 py-2 text-xs font-medium text-white shadow-xl backdrop-blur">
          {saveNotice}
        </div>
      )}
    </div>
  );
}
