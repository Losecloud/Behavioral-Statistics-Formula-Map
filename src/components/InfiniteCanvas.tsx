import React, { useRef, useState, useEffect, useLayoutEffect, useCallback, useMemo } from 'react';
import { StatNode, StatEdge, type EdgeSide } from '../types/stats';
import { CLUSTERS_CONFIG, STRONG_LINKS } from '../data/statsMapData';
import { MathView, RichText, nameToRichText, aliasToLatex } from './MathView';
import { AdaptiveMathView } from './AdaptiveMathView';
import { fetchIllustrationCovers, ILLUS_UPDATED_EVENT, IllustrationCover } from './IllustrationPanel';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  RotateCcw,
  Compass,
  Sparkles
} from 'lucide-react';

interface InfiniteCanvasProps {
  nodes: StatNode[];
  edges: StatEdge[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  activeChapterFilter: string | null;
  theme: 'dark' | 'light';
  isEditMode?: boolean;
  onMoveNode?: (nodeId: string, x: number, y: number) => void;
  reciteMode?: boolean;
}

const DEFAULT_NODE_WIDTH = 290;
const DEFAULT_NODE_HEIGHT = 145;
const CLUSTER_TITLE_FONT_SIZE = 26;

// 无限画布视口缓存：记录世界坐标中心与缩放比例，刷新后按当前窗口尺寸恢复
const VIEWPORT_STORAGE_KEY = 'stats-formula-map:viewport:v2';

interface SavedViewport {
  scale: number;
  centerX: number;
  centerY: number;
}

const readSavedViewport = (): SavedViewport | null => {
  try {
    const raw = localStorage.getItem(VIEWPORT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedViewport>;
    const { scale, centerX, centerY } = parsed;
    if (
      typeof scale !== 'number' ||
      typeof centerX !== 'number' ||
      typeof centerY !== 'number' ||
      !Number.isFinite(scale) ||
      !Number.isFinite(centerX) ||
      !Number.isFinite(centerY) ||
      scale < 0.16 ||
      scale > 3
    ) {
      return null;
    }
    return { scale, centerX, centerY };
  } catch {
    return null;
  }
};

const writeSavedViewport = (viewport: SavedViewport) => {
  try {
    localStorage.setItem(VIEWPORT_STORAGE_KEY, JSON.stringify(viewport));
  } catch {
    // 隐私模式或 file:// 环境下可能不可写，忽略即可
  }
};

// 章节归属判断：跨章节点（如“12 ... / 10 ...”两段）在对应章节下都会显示
const matchesChapter = (node: StatNode, chapter: string | null) => {
  if (!chapter) return true;
  return node.chapter.split(' / ').some(part => part.startsWith(`${chapter} `));
};

// 簇级流向主干（仅保留核心推演链，避免跨簇箭头过多形成噪声）
const CLUSTER_FLOW_PAIRS: Array<[string, string]> = [
  ['foundation', 'sampling'],
  ['sampling', 'paradigm'],
  ['paradigm', 't_branch'],
  ['paradigm', 'anova_branch'],
  ['t_branch', 'convergence'],
  ['anova_branch', 'convergence'],
  ['convergence', 'relation_chi'],
];

// 簇级流向箭头：直接调用 Font Awesome 6 Free Solid 的 arrow-right-long 官方路径（512×512 视图）
// 箭头头部与杆径固定，仅杆身随簇间距伸缩，既保持统一造型又能填满空隙
const CLUSTER_FLOW_ARROW_PATH =
  'M502.6 278.6c12.5-12.5 12.5-32.8 0-45.3l-128-128c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L402.7 224 32 224c-17.7 0-32 14.3-32 32s14.3 32 32 32l370.7 0-73.4 73.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l128-128z';
const CLUSTER_FLOW_ARROW_VIEW_W = 502.6;
const CLUSTER_FLOW_ARROW_VIEW_SHAFT = 64;

/**
 * 连线几何：SVG 路径与 HTML 标签层共用同一份锚点计算，避免两处重复。
 */
const computeEdgeGeometry = (src: StatNode, tgt: StatNode, edge?: StatEdge) => {
  const srcW = src.width || DEFAULT_NODE_WIDTH;
  const srcH = src.height || DEFAULT_NODE_HEIGHT;
  const tgtW = tgt.width || DEFAULT_NODE_WIDTH;
  const tgtH = tgt.height || DEFAULT_NODE_HEIGHT;

  // 自定义锚点：按指定边引出/流入，用于绕开相邻卡片、错开同一侧的分支端点
  if (edge?.sourceAnchor || edge?.targetAnchor) {
    const anchorOf = (node: StatNode, side: EdgeSide, offset = 0) => {
      const w = node.width || DEFAULT_NODE_WIDTH;
      const h = node.height || DEFAULT_NODE_HEIGHT;
      switch (side) {
        case 'top':
          return { x: node.x + w / 2 + offset, y: node.y, nx: 0, ny: -1 };
        case 'bottom':
          return { x: node.x + w / 2 + offset, y: node.y + h, nx: 0, ny: 1 };
        case 'left':
          return { x: node.x, y: node.y + h / 2 + offset, nx: -1, ny: 0 };
        default:
          return { x: node.x + w, y: node.y + h / 2 + offset, nx: 1, ny: 0 };
      }
    };
    const p1 = anchorOf(src, edge.sourceAnchor || 'right', edge.sourceAnchorOffset);
    const p2 = anchorOf(tgt, edge.targetAnchor || 'left', edge.targetAnchorOffset);
    // 同上：自定义锚点也要限制控制点长度，避免近距离连线回勾
    const anchorDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const d = Math.min(Math.max(30, anchorDist * 0.45), Math.max(8, anchorDist * 0.5), 90);
    const c1 = { x: p1.x + p1.nx * d, y: p1.y + p1.ny * d };
    const c2 = { x: p2.x + p2.nx * d, y: p2.y + p2.ny * d };

    return {
      pathD: `M ${p1.x} ${p1.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`,
      labelX: (p1.x + 3 * c1.x + 3 * c2.x + p2.x) / 8,
      labelY: (p1.y + 3 * c1.y + 3 * c2.y + p2.y) / 8,
      flat: false,
    };
  }

  // 起点与终点的垂直高度差决定端点伸出长度：贴平则直接起曲线，落差越大越保留固定段
  const stubFactorFor = (levelDiff: number) =>
    levelDiff <= 20 ? 0 : levelDiff >= 100 ? 1 : 0.5;

  // Smart perpendicular anchor calculations:
  const isVerticalStack = Math.abs(src.x - tgt.x) < 40 && tgt.y > src.y + srcH;

  if (isVerticalStack) {
    const x1 = src.x + srcW / 2;
    const y1 = src.y + srcH;
    const x2 = tgt.x + tgtW / 2;
    const y2 = tgt.y;
    const stub = 14 * stubFactorFor(Math.abs(y2 - y1));
    const gap = y2 - y1;
    const dy = stub === 0 ? Math.max(4, gap * 0.5) : Math.max(15, (gap - stub * 2) * 0.4);

    return {
      pathD: `M ${x1} ${y1} L ${x1} ${y1 + stub} C ${x1} ${y1 + stub + dy}, ${x2} ${y2 - stub - dy}, ${x2} ${y2 - stub} L ${x2} ${y2}`,
      labelX: (x1 + x2) / 2 + 10,
      labelY: (y1 + y2) / 2,
      flat: false,
    };
  }

  const x1 = src.x + srcW;
  const y1 = src.y + srcH / 2;
  const x2 = tgt.x;
  const y2 = tgt.y + tgtH / 2;
  // 左右相邻且水平中心线几乎齐平时，标签改为窄列排布并下移到连线下方，避免压线
  const flat = Math.abs(y2 - y1) <= 20 && x2 >= x1 && x2 - x1 <= 120;
  const stubScale = stubFactorFor(Math.abs(y2 - y1));
  const stubOut = 20 * stubScale;
  const stubIn = 20 * stubScale;
  // 控制点长度不得超过跨度的一半：否则 40–50px 的近邻连线会出现控制点互相越界的
  // 「天鹅颈」回勾（x1+dx > x2-dx），曲线先冲过头再折回来
  const spanX = Math.abs(x2 - x1);
  const dx = Math.min(Math.max(30, spanX * 0.35), Math.max(8, spanX * 0.5));

  return {
    pathD: `M ${x1} ${y1} L ${x1 + stubOut} ${y1} C ${x1 + stubOut + dx} ${y1}, ${x2 - stubIn - dx} ${y2}, ${x2 - stubIn} ${y2} L ${x2} ${y2}`,
    labelX: (x1 + x2) / 2,
    labelY: (y1 + y2) / 2 + (flat ? 8 : -8),
    flat,
  };
};

export const InfiniteCanvas: React.FC<InfiniteCanvasProps> = ({
  nodes,
  edges,
  selectedNodeId,
  onSelectNode,
  activeChapterFilter,
  theme,
  isEditMode = false,
  onMoveNode,
  reciteMode = false,
}) => {
  const isDark = theme === 'dark';
  const containerRef = useRef<HTMLDivElement>(null);

  // Viewport transformation state: pan (x, y) and zoom (scale)
  const [transform, setTransform] = useState<{ x: number; y: number; scale: number }>({
    x: 60,
    y: 40,
    scale: 0.55,
  });
  const transformRef = useRef(transform);
  transformRef.current = transform;
  const didInitViewportRef = useRef(false);

  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  // 编辑模式下拖动单个卡片：记录起拖位置与该卡片的世界坐标
  const nodeDragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    nodeX: number;
    nodeY: number;
  } | null>(null);
  const pointerDownRef = useRef<{
    x: number;
    y: number;
    nodeId: string | null;
    hasMoved: boolean;
    isDown: boolean;
  }>({
    x: 0,
    y: 0,
    nodeId: null,
    hasMoved: false,
    isDown: false,
  });

  const [showMinimap, setShowMinimap] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Hovered or pinned upstream target node ID for input explanations interaction
  const [hoveredTargetId, setHoveredTargetId] = useState<string | null>(null);
  const [pinnedTargetIds, setPinnedTargetIds] = useState<Set<string>>(new Set());

  // 插图变更时刷新卡片角标缩略图（缩略图由 IndexedDB 提供，避免解码原图）
  const [covers, setCovers] = useState<Record<string, IllustrationCover>>({});
  useEffect(() => {
    let live = true;
    const reload = () => {
      void fetchIllustrationCovers().then(next => {
        if (live) setCovers(next);
      });
    };
    reload();
    window.addEventListener(ILLUS_UPDATED_EVENT, reload);
    return () => {
      live = false;
      window.removeEventListener(ILLUS_UPDATED_EVENT, reload);
    };
  }, []);

  // 连线标签防重叠：测量实际尺寸后按分离方向等距错开
  const [labelOffsets, setLabelOffsets] = useState<Record<string, { dx: number; dy: number }>>({});
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});

  useLayoutEffect(() => {
    const items: Array<{
      id: string;
      w: number;
      h: number;
      flat: boolean;
      cx: number;
      cy: number;
      dx: number;
      dy: number;
    }> = [];

    edges.forEach(edge => {
      if (!edge.label) return;
      const el = labelElsRef.current[edge.id];
      const src = nodes.find(n => n.id === edge.source);
      const tgt = nodes.find(n => n.id === edge.target);
      if (!el || !src || !tgt) return;
      const geo = computeEdgeGeometry(src, tgt, edge);
      const h = el.offsetHeight;
      items.push({
        id: edge.id,
        w: el.offsetWidth,
        h,
        flat: geo.flat,
        cx: geo.labelX,
        cy: geo.flat ? geo.labelY + h / 2 : geo.labelY,
        dx: 0,
        dy: 0,
      });
    });

    // 迭代分离互相重叠的标签，双方各让一半距离
    const GAP = 6;
    for (let pass = 0; pass < 8; pass++) {
      let moved = false;
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i];
          const b = items[j];
          const overlapX = (a.w + b.w) / 2 - Math.abs(a.cx - b.cx);
          const overlapY = (a.h + b.h) / 2 - Math.abs(a.cy - b.cy);
          if (overlapX <= 0 || overlapY <= 0) continue;

          const needX = overlapX + GAP;
          const needY = overlapY + GAP;
          if (needX <= needY) {
            const dir = b.cx === a.cx ? 1 : Math.sign(b.cx - a.cx);
            const shift = needX / 2;
            a.dx -= dir * shift;
            b.dx += dir * shift;
            a.cx -= dir * shift;
            b.cx += dir * shift;
          } else {
            const dir = b.cy === a.cy ? 1 : Math.sign(b.cy - a.cy);
            const shift = needY / 2;
            a.dy -= dir * shift;
            b.dy += dir * shift;
            a.cy -= dir * shift;
            b.cy += dir * shift;
          }
          moved = true;
        }
      }
      if (!moved) break;
    }

    const next: Record<string, { dx: number; dy: number }> = {};
    let changed = false;
    items.forEach(item => {
      next[item.id] = {
        dx: Math.round(item.dx * 10) / 10,
        dy: Math.round(item.dy * 10) / 10,
      };
      const prev = labelOffsets[item.id];
      if (!prev || Math.abs(prev.dx - item.dx) > 0.5 || Math.abs(prev.dy - item.dy) > 0.5) {
        changed = true;
      }
    });
    if (changed) setLabelOffsets(next);
    // labelOffsets 仅用于比较是否需要更新，尺寸变化由 nodes/edges 变化触发重算
  }, [nodes, edges]);

  const handleExplanationClick = (e: React.MouseEvent, targetId: string) => {
    e.stopPropagation();
    setPinnedTargetIds(prev => {
      const next = new Set(prev);
      if (next.has(targetId)) {
        next.delete(targetId);
      } else {
        next.add(targetId);
      }
      return next;
    });
  };

  // Calculate ancestor (upstream) IDs and descendant (downstream) IDs when a node is selected
  const { upstreamSet, downstreamSet } = useMemo(() => {
    if (!selectedNodeId) return { upstreamSet: new Set<string>(), downstreamSet: new Set<string>() };

    const up = new Set<string>();
    const queueUp = [selectedNodeId];
    while (queueUp.length > 0) {
      const curr = queueUp.shift()!;
      const parentEdges = edges.filter(e => e.target === curr);
      for (const e of parentEdges) {
        if (!up.has(e.source)) {
          up.add(e.source);
          queueUp.push(e.source);
        }
      }
    }

    const down = new Set<string>();
    const queueDown = [selectedNodeId];
    while (queueDown.length > 0) {
      const curr = queueDown.shift()!;
      const childEdges = edges.filter(e => e.source === curr);
      for (const e of childEdges) {
        if (!down.has(e.target)) {
          down.add(e.target);
          queueDown.push(e.target);
        }
      }
    }

    return { upstreamSet: up, downstreamSet: down };
  }, [selectedNodeId, edges]);

  // 强相关集合：与激活卡片直接相连的一跳上游 / 下游公式（其源头与直接衍生）
  const { directUpstreamSet, directDownstreamSet } = useMemo(() => {
    const up = new Set<string>();
    const down = new Set<string>();
    if (selectedNodeId) {
      edges.forEach(e => {
        if (e.target === selectedNodeId) up.add(e.source);
        if (e.source === selectedNodeId) down.add(e.target);
      });
    }
    return { directUpstreamSet: up, directDownstreamSet: down };
  }, [selectedNodeId, edges]);

  // 同源强关联集合（黄色）：直接连线之外，公式同构、同根同源或隐式推导的核心上下游
  const strongCoreSet = useMemo(() => {
    const core = new Set<string>();
    if (!selectedNodeId) return core;
    STRONG_LINKS.forEach(link => {
      if (link.source === selectedNodeId) core.add(link.target);
      else if (link.target === selectedNodeId) core.add(link.source);
    });
    return core;
  }, [selectedNodeId]);

  // Overall bounds of all nodes for fitting and minimap
  const bounds = useMemo(() => {
    if (nodes.length === 0) return { minX: 0, maxX: 1000, minY: 0, maxY: 1000, width: 1000, height: 1000 };
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    nodes.forEach(n => {
      const w = n.width || DEFAULT_NODE_WIDTH;
      const h = n.height || DEFAULT_NODE_HEIGHT;
      minX = Math.min(minX, n.x);
      maxX = Math.max(maxX, n.x + w);
      minY = Math.min(minY, n.y);
      maxY = Math.max(maxY, n.y + h);
    });
    const padding = 160;
    return {
      minX: minX - padding,
      maxX: maxX + padding,
      minY: minY - padding,
      maxY: maxY + padding,
      width: (maxX - minX) + padding * 2,
      height: (maxY - minY) + padding * 2,
    };
  }, [nodes]);

  // Fit all nodes into screen view
  const fitView = useCallback(() => {
    const el = containerRef.current;
    if (!el) return false;
    const { clientWidth, clientHeight } = el;
    // 首帧尺寸可能为 0（部分浏览器/字体加载后才完成布局）：此时不要落任何坐标
    if (clientWidth < 80 || clientHeight < 80) return false;
    const scaleX = clientWidth / bounds.width;
    const scaleY = clientHeight / bounds.height;
    const nextScale = Math.min(Math.max(Math.min(scaleX, scaleY) * 0.96, 0.2), 1.1);
    const centerX = bounds.minX + bounds.width / 2;
    const centerY = bounds.minY + bounds.height / 2;
    setTransform({
      scale: nextScale,
      x: clientWidth / 2 - centerX * nextScale,
      y: clientHeight / 2 - centerY * nextScale,
    });
    didInitViewportRef.current = true;
    return true;
  }, [bounds]);

  // Focus on a specific node with smooth animation
  const focusOnNode = useCallback((nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node || !containerRef.current) return;
    const { clientWidth, clientHeight } = containerRef.current;
    if (clientWidth < 80 || clientHeight < 80) return;
    const targetScale = 0.75;
    const nodeW = node.width || DEFAULT_NODE_WIDTH;
    const nodeH = node.height || DEFAULT_NODE_HEIGHT;
    const nodeCenterX = node.x + nodeW / 2;
    const nodeCenterY = node.y + nodeH / 2;
    setTransform({
      scale: targetScale,
      x: clientWidth / 2 - nodeCenterX * targetScale - 100, // offset slightly for right inspector drawer
      y: clientHeight / 2 - nodeCenterY * targetScale,
    });
  }, [nodes]);

  // 首次进入：优先恢复上次缓存的位置与比例；没有缓存才适应全览
  const initViewport = useCallback(() => {
    if (didInitViewportRef.current) return true;
    const el = containerRef.current;
    if (!el) return false;
    // 尺寸未就绪时不要恢复/计算，否则整层卡片会被挪到屏幕外
    if (el.clientWidth < 80 || el.clientHeight < 80) return false;
    const saved = readSavedViewport();
    if (saved) {
      // 旧缓存可能来自异常视口：中心明显跑出内容范围时不采用，直接重新适应
      const margin = Math.max(bounds.width, bounds.height);
      const inRange =
        saved.centerX > bounds.minX - margin &&
        saved.centerX < bounds.maxX + margin &&
        saved.centerY > bounds.minY - margin &&
        saved.centerY < bounds.maxY + margin;
      if (inRange) {
        setTransform({
          scale: saved.scale,
          x: el.clientWidth / 2 - saved.centerX * saved.scale,
          y: el.clientHeight / 2 - saved.centerY * saved.scale,
        });
        didInitViewportRef.current = true;
        return true;
      }
    }
    return fitView();
  }, [bounds, fitView]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || didInitViewportRef.current) return;
    if (initViewport()) return;
    const tryInit = () => {
      if (!didInitViewportRef.current) initViewport();
    };
    const timers = [window.setTimeout(tryInit, 80), window.setTimeout(tryInit, 400)];
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(tryInit) : null;
    observer?.observe(el);
    window.addEventListener('resize', tryInit);
    return () => {
      timers.forEach(t => window.clearTimeout(t));
      observer?.disconnect();
      window.removeEventListener('resize', tryInit);
    };
  }, [initViewport]);

  // 缩放 / 平移后写入缓存；防抖避免拖拽过程中频繁写 localStorage
  useEffect(() => {
    if (!didInitViewportRef.current) return;
    if (!Number.isFinite(transform.scale) || transform.scale <= 0.05) return;
    const el = containerRef.current;
    if (!el || el.clientWidth < 80 || el.clientHeight < 80) return;
    const timer = window.setTimeout(() => {
      const { x, y, scale } = transform;
      writeSavedViewport({
        scale,
        centerX: (el.clientWidth / 2 - x) / scale,
        centerY: (el.clientHeight / 2 - y) / scale,
      });
    }, 220);
    return () => window.clearTimeout(timer);
  }, [transform]);

  // 刷新 / 关闭页面前立即落盘，避免防抖计时器尚未触发
  useEffect(() => {
    const flush = () => {
      if (!didInitViewportRef.current) return;
      const el = containerRef.current;
      if (!el || el.clientWidth < 80 || el.clientHeight < 80) return;
      const { x, y, scale } = transformRef.current;
      if (!Number.isFinite(scale) || scale <= 0.05) return;
      writeSavedViewport({
        scale,
        centerX: (el.clientWidth / 2 - x) / scale,
        centerY: (el.clientHeight / 2 - y) / scale,
      });
    };
    window.addEventListener('beforeunload', flush);
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('beforeunload', flush);
      window.removeEventListener('pagehide', flush);
    };
  }, []);

  // 鼠标滚轮缩放：用原生非 passive 监听，React 的 onWheel 是 passive，preventDefault 会告警
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = element.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      const zoomFactor = event.deltaY < 0 ? 1.12 : 0.89;

      setTransform(prev => {
        const newScale = Math.min(Math.max(prev.scale * zoomFactor, 0.16), 3);
        return {
          scale: newScale,
          x: mouseX - (mouseX - prev.x) * (newScale / prev.scale),
          y: mouseY - (mouseY - prev.y) * (newScale / prev.scale),
        };
      });
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, []);

  // Pointer drag events: works seamlessly whether clicking canvas background OR starting drag inside a card!
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.button !== 1) return;
    const target = e.target as HTMLElement;

    // Only skip dragging if clicking directly on a button or an input control
    if (target.closest('button') || target.closest('input')) {
      return;
    }

    // Check if pointer hit a card
    const cardEl = target.closest('.interactive-node') as HTMLElement | null;
    const nodeId = cardEl ? cardEl.getAttribute('data-node-id') : null;

    // 编辑模式：命中卡片时改为拖动该卡片，不再触发画布平移或卡片选中
    if (isEditMode && nodeId) {
      const node = nodes.find(n => n.id === nodeId);
      if (node) {
        nodeDragRef.current = {
          id: nodeId,
          startX: e.clientX,
          startY: e.clientY,
          nodeX: node.x,
          nodeY: node.y,
        };
        pointerDownRef.current = {
          x: e.clientX,
          y: e.clientY,
          nodeId,
          hasMoved: false,
          isDown: true,
        };
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        return;
      }
    }

    pointerDownRef.current = {
      x: e.clientX,
      y: e.clientY,
      nodeId: nodeId,
      hasMoved: false,
      isDown: true,
    };

    dragStartRef.current = {
      x: e.clientX - transform.x,
      y: e.clientY - transform.y,
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pointerDownRef.current.isDown) return;

    const moveDist = Math.hypot(
      e.clientX - pointerDownRef.current.x,
      e.clientY - pointerDownRef.current.y
    );

    // 编辑模式：把屏幕位移换算成世界坐标位移，实时更新卡片位置
    const nodeDrag = nodeDragRef.current;
    if (nodeDrag) {
      if (moveDist > 4) {
        const scale = transformRef.current.scale || 1;
        onMoveNode?.(
          nodeDrag.id,
          Math.round(nodeDrag.nodeX + (e.clientX - nodeDrag.startX) / scale),
          Math.round(nodeDrag.nodeY + (e.clientY - nodeDrag.startY) / scale)
        );
      }
      return;
    }

    // If moved more than 4px, transition from stationary click to canvas panning
    if (moveDist > 4) {
      pointerDownRef.current.hasMoved = true;
      if (!isDragging) {
        setIsDragging(true);
      }
      setTransform(prev => ({
        ...prev,
        x: e.clientX - dragStartRef.current.x,
        y: e.clientY - dragStartRef.current.y,
      }));
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    // 编辑模式：结束卡片拖动，不触发选中
    if (nodeDragRef.current) {
      nodeDragRef.current = null;
      pointerDownRef.current.isDown = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      return;
    }

    if (pointerDownRef.current.isDown) {
      // If it was stationary or moved <= 4px and was on a card, treat as node selection click!
      if (!pointerDownRef.current.hasMoved && pointerDownRef.current.nodeId) {
        const clickedId = pointerDownRef.current.nodeId;
        onSelectNode(selectedNodeId === clickedId ? null : clickedId);
      }

      pointerDownRef.current.isDown = false;
      setIsDragging(false);

      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const handleZoom = (direction: 'in' | 'out') => {
    if (!containerRef.current) return;
    const { clientWidth, clientHeight } = containerRef.current;
    const factor = direction === 'in' ? 1.25 : 0.8;
    const newScale = Math.min(Math.max(transform.scale * factor, 0.16), 3);
    const centerX = clientWidth / 2;
    const centerY = clientHeight / 2;
    const newX = centerX - (centerX - transform.x) * (newScale / transform.scale);
    const newY = centerY - (centerY - transform.y) * (newScale / transform.scale);
    setTransform({ scale: newScale, x: newX, y: newY });
  };

  const handleResetZoom = () => {
    if (!containerRef.current) return;
    const { clientWidth, clientHeight } = containerRef.current;
    const newScale = 1.0;
    const centerX = clientWidth / 2;
    const centerY = clientHeight / 2;
    const newX = centerX - (centerX - transform.x) * (newScale / transform.scale);
    const newY = centerY - (centerY - transform.y) * (newScale / transform.scale);
    setTransform({ scale: newScale, x: newX, y: newY });
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  // Compute cluster bounding regions for background visual groupings with clean padding
  const clusterRegions = useMemo(() => {
    return CLUSTERS_CONFIG.map(cfg => {
      const clusterNodes = nodes.filter(n => n.cluster === cfg.id);
      if (clusterNodes.length === 0) return null;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      clusterNodes.forEach(n => {
        const w = n.width || DEFAULT_NODE_WIDTH;
        const h = n.height || DEFAULT_NODE_HEIGHT;
        minX = Math.min(minX, n.x);
        maxX = Math.max(maxX, n.x + w);
        minY = Math.min(minY, n.y);
        maxY = Math.max(maxY, n.y + h);
      });
      const padX = 36;
      const padY = 32;
      return {
        ...cfg,
        x: minX - padX,
        y: minY - padY - 30,
        width: (maxX - minX) + padX * 2,
        height: (maxY - minY) + padY * 2 + 30,
        nodeCount: clusterNodes.length,
      };
    }).filter(Boolean);
  }, [nodes]);

  // 簇间大号流向箭头：取两簇之间的空隙端口（优先水平，其次垂直），仅用于无选中卡片的总览态
  const clusterFlowSegments = useMemo(() => {
    const regionById = new Map<
      string,
      { id: string; x: number; y: number; width: number; height: number }
    >();
    clusterRegions.forEach(r => {
      if (r) regionById.set(r.id, r);
    });

    const GAP = 8;
    const overlapMid = (a1: number, a2: number, b1: number, b2: number) => {
      const lo = Math.max(a1, b1);
      const hi = Math.min(a2, b2);
      return hi > lo ? (lo + hi) / 2 : (a1 + a2 + b1 + b2) / 4;
    };

    return CLUSTER_FLOW_PAIRS.flatMap(([fromId, toId]) => {
      const from = regionById.get(fromId);
      const to = regionById.get(toId);
      if (!from || !to) return [];

      const fromRight = from.x + from.width;
      const fromBottom = from.y + from.height;
      const toRight = to.x + to.width;
      const toBottom = to.y + to.height;
      const horizontalGap = Math.max(to.x - fromRight, from.x - toRight);
      const verticalGapDown = to.y - fromBottom;
      const verticalGapUp = from.y - toBottom;

      let x1: number, y1: number, x2: number, y2: number;
      if (horizontalGap > GAP * 2) {
        // 左→右：在两簇的垂直重叠带中点画水平箭头
        const isRightward = to.x >= fromRight;
        const y = overlapMid(from.y, fromBottom, to.y, toBottom);
        x1 = isRightward ? fromRight + GAP : from.x - GAP;
        x2 = isRightward ? to.x - GAP : toRight + GAP;
        y1 = y2 = y;
      } else if (verticalGapDown > GAP * 2 || verticalGapUp > GAP * 2) {
        // 上→下 / 下→上：在两簇的水平重叠带中点画垂直箭头
        const x = overlapMid(from.x, fromRight, to.x, toRight);
        const isDownward = verticalGapDown > verticalGapUp;
        x1 = x2 = x;
        y1 = isDownward ? fromBottom + GAP : from.y - GAP;
        y2 = isDownward ? to.y - GAP : toBottom + GAP;
      } else {
        return [];
      }

      return [{ id: `${fromId}-${toId}`, x1, y1, x2, y2 }];
    });
  }, [clusterRegions]);

  // Minimap click to pan
  const handleMinimapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickRatioX = (e.clientX - rect.left) / rect.width;
    const clickRatioY = (e.clientY - rect.top) / rect.height;

    const targetX = bounds.minX + clickRatioX * bounds.width;
    const targetY = bounds.minY + clickRatioY * bounds.height;

    if (!containerRef.current) return;
    const { clientWidth, clientHeight } = containerRef.current;
    setTransform(prev => ({
      ...prev,
      x: clientWidth / 2 - targetX * prev.scale,
      y: clientHeight / 2 - targetY * prev.scale,
    }));
  };

  // Theme-specific colors
  const strokeDefault = isDark ? '#474d5c' : '#94a3b8';
  const strokeUpstream = isDark ? '#38bdf8' : '#0284c7';
  const strokeDownstream = isDark ? '#c084fc' : '#7c3aed';
  const strokeConvergence = isDark ? '#34d399' : '#059669';

  const hasSelection = Boolean(selectedNodeId);
  // 簇间流向箭头：统一使用透明白色
  const clusterFlowColor = '#ffffff';
  // 总览态清晰可辨；选中卡片后降到与虚线同级的最低显示标准 0.12
  const clusterFlowOverviewOpacity = isDark ? 0.36 : 0.55;

  const renderClusterFlow = (opacity: number) => {
    if (clusterFlowSegments.length === 0) return null;
    // 以最短的簇间空隙为基准统一缩放，保证所有箭头都能完整落在空隙内
    const gapLengths = clusterFlowSegments.map(seg => Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1));
    const baseLen = Math.min(...gapLengths);
    const scale = baseLen / CLUSTER_FLOW_ARROW_VIEW_W;
    const shaftH = CLUSTER_FLOW_ARROW_VIEW_SHAFT * scale;

    return (
      <g className="c145" style={{ pointerEvents: 'none', opacity }}>
        {clusterFlowSegments.map(seg => {
          const dx = seg.x2 - seg.x1;
          const dy = seg.y2 - seg.y1;
          const len = Math.hypot(dx, dy);
          // 间距更大时只延长尾部杆身，头部与杆径保持统一
          const extra = len - baseLen;
          const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
          return (
            <g key={seg.id} transform={`translate(${seg.x1}, ${seg.y1}) rotate(${angle})`}>
              {/* 延长的等粗杆身与图标原杆重叠同色，视觉上仍是一支完整箭头 */}
              <rect
                x={0}
                y={-shaftH / 2}
                width={extra + baseLen * 0.55}
                height={shaftH}
                rx={shaftH / 2}
                fill={clusterFlowColor}
              />
              <g transform={`translate(${extra}, 0) scale(${scale})`}>
                <path d={CLUSTER_FLOW_ARROW_PATH} transform="translate(0, -256)" fill={clusterFlowColor} />
              </g>
            </g>
          );
        })}
      </g>
    );
  };

  // 两层常驻：底层负责选中态的淡化，上层负责总览态，切换时只变透明度，保留过渡动画
  const clusterFlowBottomLayer = renderClusterFlow(hasSelection ? 0.12 : 0);
  const clusterFlowTopLayer = renderClusterFlow(hasSelection ? 0 : clusterFlowOverviewOpacity);

  // 兜底：异常视口值不允许把整层卡片移出屏幕或缩成 0
  const safeTransform = {
    scale: Number.isFinite(transform.scale) && transform.scale > 0.05 ? transform.scale : 0.55,
    x: Number.isFinite(transform.x) ? transform.x : 0,
    y: Number.isFinite(transform.y) ? transform.y : 0,
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className={`c139 ${
        isDark ? 'c140' : 'c141'
      } ${isDragging ? 'c142' : ''}`}
      style={{ touchAction: 'none' }}
    >
      {/* Background Dot Grid */}
      <div
        className="c143"
        style={{
          backgroundImage: `radial-gradient(${isDark ? '#272b35' : '#cbd5e1'} 1.2px, transparent 1.2px)`,
          backgroundSize: `${32 * transform.scale}px ${32 * transform.scale}px`,
          backgroundPosition: `${transform.x}px ${transform.y}px`,
        }}
      />

      {/* Primary SVG Connectors Layer */}
      <svg
        className="c144"
        style={{ overflow: 'visible' }}
      >
        <defs>
          <marker
            id="arrow-default"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={strokeDefault} />
          </marker>
          <marker
            id="arrow-upstream"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={strokeUpstream} />
          </marker>
          <marker
            id="arrow-downstream"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={strokeDownstream} />
          </marker>
          <marker
            id="arrow-convergence"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={strokeConvergence} />
          </marker>
        </defs>

        <g transform={`translate(${safeTransform.x}, ${safeTransform.y}) scale(${safeTransform.scale})`}>
          {/* 选中卡片时：簇箭头沉到底层并淡化，让位给公式源流线 */}
          {clusterFlowBottomLayer}
          {/* Render Cluster Background Groups */}
          {clusterRegions.map(region => {
            if (!region) return null;
            const isDimmed =
              Boolean(activeChapterFilter) &&
              !nodes.some(n => n.cluster === region.id && matchesChapter(n, activeChapterFilter));
            return (
              <g
                key={region.id}
                className="c145"
                style={{ opacity: isDimmed ? 0.15 : 1 }}
              >
                <rect
                  x={region.x}
                  y={region.y}
                  width={region.width}
                  height={region.height}
                  rx={22}
                  fill={isDark ? 'rgba(18, 20, 26, 0.75)' : 'rgba(255, 255, 255, 0.85)'}
                  stroke={isDark ? '#262933' : '#cbd5e1'}
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                />
                <text
                  x={region.x + 24}
                  y={region.y + 36}
                  fill={isDark ? '#a1a1aa' : '#475569'}
                  fontSize={CLUSTER_TITLE_FONT_SIZE}
                  fontWeight={600}
                  className="c146"
                >
                  {region.name} · <tspan fill={isDark ? '#71717a' : '#94a3b8'}>{region.chapterRange}</tspan>
                </text>
              </g>
            );
          })}

          {/* Render Curved Edge Connections with clean perpendicular takeoff and landing */}
          {edges.map(edge => {
            const src = nodes.find(n => n.id === edge.source);
            const tgt = nodes.find(n => n.id === edge.target);
            if (!src || !tgt) return null;

            const srcW = src.width || DEFAULT_NODE_WIDTH;
            const srcH = src.height || DEFAULT_NODE_HEIGHT;
            const tgtW = tgt.width || DEFAULT_NODE_WIDTH;
            const tgtH = tgt.height || DEFAULT_NODE_HEIGHT;

            // 三段式关联度：强相关（与激活卡片直接相连）/ 弱相关（同处一条上下游链路）/ 无相关
            const isStrongEdge =
              Boolean(selectedNodeId) &&
              (edge.source === selectedNodeId || edge.target === selectedNodeId);
            const sourceRelated =
              edge.source === selectedNodeId ||
              upstreamSet.has(edge.source) ||
              downstreamSet.has(edge.source);
            const targetRelated =
              edge.target === selectedNodeId ||
              upstreamSet.has(edge.target) ||
              downstreamSet.has(edge.target);
            const isWeakEdge =
              Boolean(selectedNodeId) && !isStrongEdge && sourceRelated && targetRelated;
            // 无卡片选中（默认全灰总览）时，所有连线统一降到最淡层级，避免网格噪声
            const isDimEdge = !isStrongEdge && !isWeakEdge;

            let strokeColor = strokeDefault;
            let strokeWidth = 1.5;
            let marker = 'url(#arrow-default)';

            if (isStrongEdge) {
              if (edge.type === 'convergence') {
                strokeColor = strokeConvergence;
                strokeWidth = 2.4;
                marker = 'url(#arrow-convergence)';
              } else if (edge.target === selectedNodeId) {
                strokeColor = strokeUpstream;
                strokeWidth = 2.8;
                marker = 'url(#arrow-upstream)';
              } else {
                strokeColor = strokeDownstream;
                strokeWidth = 2.4;
                marker = 'url(#arrow-downstream)';
              }
            }

            const { pathD } = computeEdgeGeometry(src, tgt, edge);

            const isChapterDimEdge =
              Boolean(activeChapterFilter) &&
              (!matchesChapter(src, activeChapterFilter) || !matchesChapter(tgt, activeChapterFilter));

            return (
              <g
                key={edge.id}
                className="c145"
                style={{ opacity: isDimEdge || isChapterDimEdge ? 0.12 : 1 }}
              >
                <path
                  d={pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  markerEnd={marker}
                  strokeDasharray={edge.type === 'branch_split' ? '5 3' : undefined}
                />
              </g>
            );
          })}
          {/* 无选中卡片的总览态：簇箭头压在普通连线之上，仅作宏观流向提示 */}
          {clusterFlowTopLayer}
        </g>
      </svg>

      {/* Edge Labels DOM Layer: KaTeX 只能渲染为 HTML，SVG <text> 无法承载，故与节点层同变换单独绘制 */}
      <div
        className="c148"
        style={{
          transform: `translate(${safeTransform.x}px, ${safeTransform.y}px) scale(${safeTransform.scale})`,
          transformOrigin: '0 0',
        }}
      >
        {edges.map(edge => {
          if (!edge.label) return null;
          const src = nodes.find(n => n.id === edge.source);
          const tgt = nodes.find(n => n.id === edge.target);
          if (!src || !tgt) return null;

          const isStrongEdge =
            Boolean(selectedNodeId) &&
            (edge.source === selectedNodeId || edge.target === selectedNodeId);
          const sourceRelated =
            edge.source === selectedNodeId ||
            upstreamSet.has(edge.source) ||
            downstreamSet.has(edge.source);
          const targetRelated =
            edge.target === selectedNodeId ||
            upstreamSet.has(edge.target) ||
            downstreamSet.has(edge.target);
          const isWeakEdge =
            Boolean(selectedNodeId) && !isStrongEdge && sourceRelated && targetRelated;
          const isDimEdge = !isStrongEdge && !isWeakEdge;
          const isChapterDimEdge =
            Boolean(activeChapterFilter) &&
            (!matchesChapter(src, activeChapterFilter) || !matchesChapter(tgt, activeChapterFilter));

          const { labelX, labelY, flat } = computeEdgeGeometry(src, tgt, edge);
          const labelOffset = labelOffsets[edge.id];

          const labelColor = isStrongEdge
            ? edge.target === selectedNodeId
              ? strokeUpstream
              : strokeDownstream
            : isDark
            ? '#9ca3af'
            : '#64748b';

          return (
            <div
              key={edge.id}
              ref={el => {
                labelElsRef.current[edge.id] = el;
              }}
              data-flat={flat ? '1' : '0'}
              className="c147"
              style={{
                position: 'absolute',
                left: labelX + (labelOffset?.dx || 0),
                top: labelY + (labelOffset?.dy || 0),
                transform: flat ? 'translate(-50%, 0)' : 'translate(-50%, -50%)',
                opacity: isDimEdge || isChapterDimEdge ? 0.12 : 1,
                whiteSpace: flat ? 'normal' : 'nowrap',
                width: flat ? 84 : undefined,
                wordBreak: flat ? 'break-all' : undefined,
                textAlign: flat ? 'center' : undefined,
                fontSize: 10.5,
                fontWeight: 500,
                lineHeight: '18px',
                padding: '0 6px',
                borderRadius: 6,
                color: labelColor,
                background: isDark ? '#14161c' : '#ffffff',
                border: `0.8px solid ${isDark ? '#2d323f' : '#e2e8f0'}`,
              }}
            >
              <RichText text={edge.label} />
            </div>
          );
        })}
      </div>

      {/* Nodes DOM Layer (Vivid High Contrast Selected State & Theme Adaptation) */}
      <div
        className="c148"
        style={{
          transform: `translate(${safeTransform.x}px, ${safeTransform.y}px) scale(${safeTransform.scale})`,
          transformOrigin: '0 0',
        }}
      >
        {nodes.map(node => {
          const isSelected = selectedNodeId === node.id;
          // 该卡片已加载的插图封面（默认第 1 张），用于右下角快速定位
          const cover = covers[node.id];
          // 强相关：与激活卡片一跳直接相连的上游源头 / 下游衍生
          const isDirectUpstream = directUpstreamSet.has(node.id);
          const isDirectDownstream = directDownstreamSet.has(node.id);
          // 同源强关联：直接连线之外，公式同构 / 同根同源 / 隐式推导的核心上下游
          const isStrongCore = strongCoreSet.has(node.id);
          // 无相关：既非直接相连，也不在同一条上下游链路（祖先 / 衍生）上
          const isUnrelated =
            Boolean(selectedNodeId) &&
            !isSelected &&
            !isDirectUpstream &&
            !isDirectDownstream &&
            !isStrongCore &&
            !upstreamSet.has(node.id) &&
            !downstreamSet.has(node.id);
          // 章节筛选为排他浏览：非本章节卡片淡出到几乎不可见且不可交互
          const isChapterExcluded =
            Boolean(activeChapterFilter) && !matchesChapter(node, activeChapterFilter);
          const isDimmed = isUnrelated || isChapterExcluded;

          const cardWidth = node.width || DEFAULT_NODE_WIDTH;
          const cardHeight = node.height || DEFAULT_NODE_HEIGHT;

          // Role indicator styling
          const roleConfig = {
            foundation: {
              label: '基石',
              bgDark: 'c149',
              bgLight: 'c150',
            },
            signal: {
              label: '信号',
              bgDark: 'c151',
              bgLight: 'c152',
            },
            noise: {
              label: '噪声',
              bgDark: 'c153',
              bgLight: 'c154',
            },
            statistic: {
              label: '统计量',
              bgDark: 'c155',
              bgLight: 'c156',
            },
            effect_size: {
              label: '效应量',
              bgDark: 'c157',
              bgLight: 'c158',
            },
            inference: {
              label: '推断',
              bgDark: 'c159',
              bgLight: 'c160',
            },
          }[node.role];

          // High Contrast Border & Ring styling for dark & light mode
          let cardStyleClass = '';
          const hasActiveSelection = Boolean(selectedNodeId);

          if (isDark) {
            if (isSelected) {
              // High contrast luminous dark state: vibrant sky cyan border and ring with noticeable glow
              cardStyleClass =
                'ring-4 ring-sky-400/40 border-2 border-sky-400 bg-[#122238] shadow-[0_0_35px_rgba(56,189,248,0.45)] scale-[1.04] z-30';
            } else if (isDirectUpstream) {
              cardStyleClass =
                'ring-2 ring-sky-500/60 border-2 border-sky-400/80 bg-[#0e1927] shadow-[0_0_15px_rgba(56,189,248,0.2)] z-20';
            } else if (isDirectDownstream) {
              cardStyleClass =
                'ring-2 ring-purple-500/60 border-2 border-purple-400/80 bg-[#191128] shadow-[0_0_15px_rgba(168,85,247,0.2)] z-20';
            } else if (isStrongCore) {
              // 同源强关联（黄色）：公式同构、同根同源的上下游核心节点
              cardStyleClass =
                'ring-2 ring-amber-400/70 border-2 border-amber-300/90 bg-[#241f0c] shadow-[0_0_16px_rgba(250,204,21,0.25)] z-20';
            } else {
              // Non-related cards when something is selected use default neutral grey border
              cardStyleClass =
                'bg-[#13151b] border border-[#252833] hover:border-[#3e4455] shadow-xs';
            }
          } else {
            if (isSelected) {
              cardStyleClass =
                'ring-4 ring-sky-500/30 border-2 border-sky-600 bg-sky-50/80 shadow-2xl scale-[1.04] z-30';
            } else if (isDirectUpstream) {
              cardStyleClass =
                'ring-2 ring-sky-400 border-sky-500 bg-sky-50/40 z-20 shadow-sm';
            } else if (isDirectDownstream) {
              cardStyleClass =
                'ring-2 ring-purple-400 border-purple-500 bg-purple-50/40 z-20 shadow-sm';
            } else if (isStrongCore) {
              // 同源强关联（黄色）：公式同构、同根同源的上下游核心节点
              cardStyleClass =
                'ring-2 ring-amber-400 border-amber-500 bg-amber-50/70 z-20 shadow-sm';
            } else {
              // Non-related cards use default neutral grey border
              cardStyleClass =
                'bg-white border border-slate-200 hover:border-slate-400 shadow-sm';
            }
          }

          // 名称右侧展示的常用缩写别名（如 SSE / MSE / RMSE）：只取短、无空格、含拉丁/希腊字符的缩写
          const aliasTag = (() => {
            const seen = new Set<string>();
            const picked: string[] = [];
            for (const alias of node.aliases || []) {
              if (alias.length > 10 || /\s/.test(alias) || !/[A-Za-z²σφηχ]/.test(alias)) continue;
              const key = alias.replace(/²/g, '2');
              if (seen.has(key)) continue;
              seen.add(key);
              picked.push(alias);
              if (picked.length === 2) break;
            }
            return picked.map(alias => `$${aliasToLatex(alias)}$`).join(' / ');
          })();

          return (
            <div
              key={node.id}
              data-node-id={node.id}
              className={`c161 interactive-node ${cardStyleClass}`}
              style={{
                left: `${node.x}px`,
                top: `${node.y}px`,
                width: `${cardWidth}px`,
                minHeight: `${cardHeight}px`,
                opacity: isChapterExcluded ? 0.08 : isDimmed ? 0.22 : 1,
                pointerEvents: isChapterExcluded ? 'none' : undefined,
                cursor: isEditMode ? 'move' : undefined,
              }}
            >
              <div className="c162">
                {/* Node Header Row */}
                <div className="c163">
                  <span
                    className={`c164 ${
                      isDark ? 'c15' : 'c16'
                    }`}
                  >
                    {node.chapter.includes(' / ')
                      ? `${node.chapter.split(' ')[0]} ${node.chapter.split(' ')[1] || ''}`
                      : node.chapter}
                  </span>
                  <span
                    className={`c165 ${
                      isDark
                        ? roleConfig.bgDark
                        : roleConfig.bgLight
                    }`}
                  >
                    {roleConfig.label}
                  </span>
                </div>

                {/* Formula Name */}
                <div
                  className={`c166 flex items-baseline justify-between gap-1.5 ${
                    isSelected
                      ? isDark
                        ? 'c21'
                        : 'c167'
                      : isDark
                      ? 'c168'
                      : 'c22'
                  }`}
                >
                  <span className="min-w-0 truncate">
                    <RichText text={nameToRichText(node.name)} />
                  </span>
                  {aliasTag && (
                    <span
                      title={(node.aliases || []).join(' / ')}
                      className={`shrink-0 text-[10px] leading-none ${
                        isDark ? 'text-zinc-300' : 'text-slate-500'
                      }`}
                    >
                      <RichText text={aliasTag} />
                    </span>
                  )}
                </div>

                {/* KaTeX Equation Area: High Contrast Box with Adaptive Sizing */}
                <div
                  className={`c169 relative ${
                    isSelected
                      ? isDark
                        ? 'c170'
                        : 'c171'
                      : isDark
                      ? 'c172'
                      : 'c173'
                  }`}
                >
                  <AdaptiveMathView
                    math={node.latex}
                    className={`c174 ${
                      isSelected
                        ? isDark
                          ? 'c175'
                          : 'c176'
                        : isDark
                        ? 'c168'
                        : 'c77'
                    } c116`}
                  />
                  {node.altFormula && (
                    <div
                      className={`c178 ${
                        isSelected
                          ? isDark
                            ? 'c179'
                            : 'c180'
                          : isDark
                          ? 'c181'
                          : 'c182'
                      }`}
                    >
                      <div className="flex flex-col items-center gap-0.5">
                        {(Array.isArray(node.altFormula) ? node.altFormula : [node.altFormula]).map(
                          (formula, idx) => (
                            <AdaptiveMathView key={idx} math={formula} className="c183" />
                          )
                        )}
                      </div>
                    </div>
                  )}
                  {reciteMode && !isSelected && (
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 rounded-lg ${
                        isDark ? 'bg-[#2b2f3a]' : 'bg-slate-300'
                      }`}
                    />
                  )}
                </div>

                {/* Bottom: 输入端解释 (取消簇名显示，按公式阅读顺序解释上游函数变量信息) */}
                <div
                  className={`c184 ${
                    isSelected
                      ? isDark
                        ? 'c185'
                        : 'c186'
                      : isDark
                      ? 'c187'
                      : 'c188'
                  }`}
                >
                  {/* 插图封面铺满该区块，作为最底层背景，完整等比显示 */}
                  {cover && (
                    <img
                      src={cover.src}
                      alt=""
                      className="pointer-events-none absolute inset-0 z-0 h-full w-full object-contain object-right-bottom opacity-40"
                      style={
                        isDark && cover.tone === 'light'
                          ? { filter: 'invert(1) hue-rotate(180deg)' }
                          : undefined
                      }
                    />
                  )}
                  <div className="relative z-10">
                    {node.inputExplanations && node.inputExplanations.length > 0 ? (
                    <div className="c189">
                      {node.inputExplanations.map((exp, idx) => {
                        // Find matching upstream or related node by symbol or label or keyword
                        const matchedNode = nodes.find(n =>
                          exp.symbol.replace(/\\s\^2|\\s|\\sigma/g, '').includes(n.id) ||
                          node.upstreamIds.includes(n.id) ||
                          n.name.includes(exp.label.slice(0, 2)) ||
                          exp.label.includes(n.name.slice(0, 2))
                        );
                        const targetId = matchedNode ? matchedNode.id : node.upstreamIds[0];
                        const isHovered = targetId && hoveredTargetId === targetId;
                        const isPinned = targetId && pinnedTargetIds.has(targetId);

                        return (
                          <div
                            key={idx}
                            onMouseEnter={() => targetId && setHoveredTargetId(targetId)}
                            onMouseLeave={() => setHoveredTargetId(null)}
                            onClick={(e) => targetId && handleExplanationClick(e, targetId)}
                            title="鼠标悬浮高亮上游卡片与俯瞰图，点击固化激活多个卡片"
                            className={`c190 ${
                              isPinned
                                ? isDark
                                  ? 'c191'
                                  : 'c192'
                                : isHovered
                                ? isDark
                                  ? 'c193'
                                  : 'c194'
                                : isDark
                                ? 'c195'
                                : 'c196'
                            }`}
                          >
                            <span className="c197">
                              <MathView
                                math={exp.symbol}
                                className={`c198 ${
                                  isPinned || isHovered
                                    ? isDark
                                      ? 'c46'
                                      : 'c47'
                                    : isDark
                                    ? 'c199'
                                    : 'c200'
                                }`}
                              />
                            </span>
                            <span
                              className={`c201 ${
                                isDark ? 'c202' : 'c203'
                              }`}
                            >
                              ：
                            </span>
                            <span className="c204">
                              <RichText text={exp.label} />
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div
                      className={`c205 ${
                        isDark ? 'c202' : 'c203'
                      }`}
                    >
                      基准原语（无上游复合变量）
                    </div>
                  )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Canvas Controls Toolbar */}
      <div
        className={`c206 ${
          isDark
            ? 'c207'
            : 'c208'
        }`}
      >
        <button
          onClick={() => handleZoom('in')}
          title="放大 (Ctrl + 滚轮向上)"
          className={`c209 ${
            isDark ? 'c210' : 'c211'
          }`}
        >
          <ZoomIn className="c212" />
        </button>
        <button
          onClick={() => handleZoom('out')}
          title="缩小 (Ctrl + 滚轮向下)"
          className={`c209 ${
            isDark ? 'c210' : 'c211'
          }`}
        >
          <ZoomOut className="c212" />
        </button>
        <button
          onClick={handleResetZoom}
          title="100% 原始比例"
          className={`c213 ${
            isDark ? 'c210' : 'c211'
          }`}
        >
          {Math.round(transform.scale * 100)}%
        </button>
        <div className={`c214 ${isDark ? 'c215' : 'c216'}`} />
        <button
          onClick={fitView}
          title="自适应画布居中"
          className={`c217 ${
            isDark ? 'c210' : 'c211'
          }`}
        >
          <RotateCcw className="c218" />
          <span>适应全图</span>
        </button>
        <button
          onClick={() => setShowMinimap(!showMinimap)}
          title="切换小地图导览"
          className={`c209 ${
            showMinimap
              ? isDark
                ? 'c219'
                : 'c220'
              : isDark
              ? 'c210'
              : 'c211'
          }`}
        >
          <Compass className="c212" />
        </button>
        <button
          onClick={toggleFullscreen}
          title="全屏切换"
          className={`c209 ${
            isDark ? 'c210' : 'c211'
          }`}
        >
          {isFullscreen ? <Minimize2 className="c212" /> : <Maximize2 className="c212" />}
        </button>
      </div>

      {/* Interactive Minimap */}
      {showMinimap && (
        <div
          className={`c221 ${
            isDark
              ? 'c222'
              : 'c223'
          }`}
        >
          <div
            className={`c224 ${
              isDark ? 'c15' : 'c16'
            }`}
          >
            <span>全局俯瞰图</span>
            <span className="c225">{nodes.length} 核心公式</span>
          </div>
          <div
            onClick={handleMinimapClick}
            className={`c226 ${
              isDark
                ? 'c227'
                : 'c228'
            }`}
          >
            {/* Minimap Node Dots */}
            {nodes.map(n => {
              const nx = ((n.x - bounds.minX) / bounds.width) * 100;
              const ny = ((n.y - bounds.minY) / bounds.height) * 100;
              const isSelected = selectedNodeId === n.id;
              const isHoveredTarget = hoveredTargetId === n.id;
              const isPinnedTarget = pinnedTargetIds.has(n.id);
              const isHighlighted = isSelected || isHoveredTarget || isPinnedTarget;

              return (
                <div
                  key={n.id}
                  className={`c229 ${
                    isHighlighted
                      ? isDark
                        ? 'c230'
                        : 'c231'
                      : isDark
                      ? 'c232'
                      : 'c233'
                  }`}
                  style={{ left: `${nx}%`, top: `${ny}%` }}
                />
              );
            })}

            {/* Current Viewport Box Indicator */}
            {containerRef.current && (
              <div
                className={`c234 ${
                  isDark
                    ? 'c235'
                    : 'c236'
                }`}
                style={{
                  left: `${Math.max(0, ((-transform.x - bounds.minX * transform.scale) / (bounds.width * transform.scale)) * 100)}%`,
                  top: `${Math.max(0, ((-transform.y - bounds.minY * transform.scale) / (bounds.height * transform.scale)) * 100)}%`,
                  width: `${Math.min(100, ((containerRef.current.clientWidth / transform.scale) / bounds.width) * 100)}%`,
                  height: `${Math.min(100, ((containerRef.current.clientHeight / transform.scale) / bounds.height) * 100)}%`,
                }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
