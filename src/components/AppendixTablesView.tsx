import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Sigma,
  ArrowUpDown,
  SigmaSquare,
  FunctionSquare,
  ListOrdered,
  ChartScatter,
  Percent,
} from 'lucide-react';
import {
  Z_ROWS,
  T_TABLE,
  FMAX_TABLE,
  F_TABLE,
  Q_TABLE,
  R_TABLE,
  CHI2_TABLE,
  ZRow,
} from '../data/appendixTables';
import { DistributionGlyph } from './DistributionGlyph';

type TableKey = 'z' | 't' | 'fmax' | 'F' | 'q' | 'r' | 'chi2';

interface TableMeta {
  key: TableKey;
  label: string;
  /** 中文简称：显示在子表签上，便于不看符号也认得出是哪张表 */
  alias: string;
  /** 中文全称：悬停提示与表格说明用 */
  cn: string;
  title: string;
  desc: string;
  note: string;
  icon: React.ComponentType<{ className?: string }>;
  rowLabel: string;
}

const TABLES: TableMeta[] = [
  {
    key: 'z',
    label: 'z 表',
    alias: '单位正态',
    cn: '标准正态分布 z 值表（单位正态表）',
    title: '表 B.1 · 单位正态 z 表 (The Unit Normal Table)',
    desc: 'z = 0.00–3.24 步长 0.01，外加 3.30–4.00 步长 0.10 的尾部概览；共 333 个 z 值，左右双栏显示（对照原书每页 A/B/C/D 两组并排）。',
    note: '列含义：B = 主体比例（均值至 z 的累积面积）；C = 尾端比例；D = 均值与 z 分数之间的比例。z ≥ 3.30 起原书仅以 0.10 步长给出尾部。',
    icon: Sigma,
    rowLabel: 'z 分数',
  },
  {
    key: 't',
    label: 't 表',
    alias: 't 临界值',
    cn: '学生 t 分布临界值表',
    title: '表 B.2 · t 分布临界值表 (The t Distribution Table)',
    desc: 'df = 1–30 及 40 / 60 / 120 / ∞；表头上下两行分别为「单侧的比例」与「双侧的比例」。',
    note: '查法：表头两行分别为「单侧的比例」（单尾，或左或右）与「双侧的比例」（双尾），同一列两者相差一倍（如单侧 .025 = 双侧 .05），临界值取 t(1 − 单侧α, df)。∞ 行即标准正态 z 值。',
    icon: ArrowUpDown,
    rowLabel: 'df',
  },
  {
    key: 'fmax',
    label: 'F-max 表',
    alias: '方差齐性',
    cn: 'Hartley 方差齐性检验 F-max 临界值表',
    title: '表 B.3 · 方差齐性 F-max 表 (The F-Max Table)',
    desc: '方差齐性检验。行标签 n−1 为各组方差估计的自由度，列为样本组数 k = 2–12。',
    note: '细体行 α = .05，粗体行 α = .01。k = 2 列满足精确恒等式 F(.975, ν, ν) / F(.995, ν, ν)；k ≥ 3 列为原书印刷值（该书此区域存在最高约 3.8% 的粗舍入误差，已用数值积分 + 蒙特卡洛交叉验证并保留原貌）。',
    icon: FunctionSquare,
    rowLabel: 'n−1',
  },
  {
    key: 'F',
    label: 'F 表',
    alias: '方差分析',
    cn: 'F 分布临界值表（方差分析用）',
    title: '表 B.4 · 方差分析 F 表 (The F Distribution Table)',
    desc: '行 = 分母自由度（1–20 连续，21–30 连续，32–50 偶数，55–1000 及 ∞）；列 = 分子自由度 1–20 选列。',
    note: '细体行 α = .05，粗体行 α = .01。用于方差分析、回归显著性检验与两总体方差比检验。',
    icon: SigmaSquare,
    rowLabel: '分母 df',
  },
  {
    key: 'q',
    label: 'q 表',
    alias: 'HSD 标准全距',
    cn: 'Tukey HSD 标准全距表（学生化极差 q 临界值）',
    title: '表 B.5 · HSD 标准全距 q 表 (The Studentized Range)',
    desc: 'Newman-Keuls 事后检验。行 = 误差项自由度（5–30 连续；21–23、25–29 及 35 为带 * 的拟合补全）；列 = 处理组数 k = 2–12，另含 40 / 60 / 120 / ∞。',
    note: '细体行 α = .05，粗体行 α = .01。q 临界值 × 组内标准误即得到事后比较的最小显著差异尺度。带 * 的自由度行由学生化极差分布精确拟合，并非原书印刷表数据。',
    icon: ListOrdered,
    rowLabel: '误差 df',
  },
  {
    key: 'r',
    label: 'r 表',
    alias: '皮尔逊相关',
    cn: '皮尔逊积差相关系数 r 临界值表',
    title: '表 B.6 · 皮尔逊相关 r 表 (Critical Values of r)',
    desc: 'df = n − 2，取 1–30 及 35–100（步长 5 / 10）。',
    note: '列头为单尾检验显著性水平，依次对应双尾 .10 / .05 / .02 / .01。|r| 超过表中值即拒绝 H₀: ρ = 0。ρ = 0 时 r 的抽样分布左右对称、形似正态但被限制在 ±1，精确密度 f(r) ∝ (1 − r²)^(df/2 − 1)，临界值由 t = r√(df)/√(1 − r²) 换算（故本表与 t 表同源，df 越大曲线越集中）。点选表格行可切换上方示意图的 df 与临界值。',
    icon: ChartScatter,
    rowLabel: 'df = n−2',
  },
  {
    key: 'chi2',
    label: 'χ² 表',
    alias: '卡方临界值',
    cn: '卡方 χ² 分布临界值表',
    title: '表 B.7 · 卡方 χ² 分布表 (The Chi-Square Distribution)',
    desc: 'df = 1–30 及 40–100；列头为上尾（右侧）面积比例。',
    note: '用于拟合度检验与独立性检验：χ² 观测值超过表中值即拒绝 H₀。',
    icon: Percent,
    rowLabel: 'df',
  },
];

// ---- 浏览位置缓存：记住上次查看的 sheet、过滤词与各表的滚动位置 ----
const APPENDIX_STORAGE_KEY = 'stats-formula-map:appendix-tables:v1';

interface AppendixPersistedState {
  active: TableKey;
  query: string;
  scrolls: Partial<Record<TableKey, number>>;
}

const readAppendixState = (): AppendixPersistedState => {
  const fallback: AppendixPersistedState = { active: 'z', query: '', scrolls: {} };
  try {
    const raw = localStorage.getItem(APPENDIX_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppendixPersistedState>;
    const active =
      parsed.active && TABLES.some(t => t.key === parsed.active)
        ? (parsed.active as TableKey)
        : fallback.active;
    const query = typeof parsed.query === 'string' ? parsed.query : '';
    const scrolls: Partial<Record<TableKey, number>> = {};
    if (parsed.scrolls && typeof parsed.scrolls === 'object') {
      (Object.keys(parsed.scrolls) as TableKey[]).forEach(k => {
        const v = parsed.scrolls?.[k];
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) scrolls[k] = v;
      });
    }
    return { active, query, scrolls };
  } catch {
    return fallback;
  }
};

const fmtZ = (v: number): string => {
  const s4 = v.toFixed(4);
  return Math.abs(v - Number(s4)) < 1e-12 ? s4 : v.toFixed(5);
};

const fmtT = (v: number | null): string => (v === null ? '—' : v.toFixed(3));

const fmt2 = (v: number | null): string =>
  v === null ? '—' : v >= 100 ? String(Math.round(v)) : v.toFixed(2);

const fmtRaw = (v: number | null): string => (v === null ? '—' : String(v));

/** 单元格选中态：row = 行键（z 值或 df），col = 视觉列序号（含标签列），alpha 区分双 α 行 */
type CellSel = { row: string; col: number; alpha?: '05' | '01' } | null;

interface AppendixTablesViewProps {
  theme: 'dark' | 'light';
}

export const AppendixTablesView: React.FC<AppendixTablesViewProps> = ({ theme }) => {
  const initialState = useMemo<AppendixPersistedState>(readAppendixState, []);

  const [active, setActive] = useState<TableKey>(initialState.active);
  const [query, setQuery] = useState(initialState.query);
  const [sel, setSel] = useState<CellSel>(null);
  const [mark, setMark] = useState<number | null>(null);
  const isDark = theme === 'dark';
  const meta = TABLES.find(t => t.key === active)!;

  // ---- 浏览位置持久化 ----
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const scrollsRef = useRef<Partial<Record<TableKey, number>>>(initialState.scrolls);
  const activeRef = useRef<TableKey>(active);
  activeRef.current = active;
  const queryRef = useRef(query);
  queryRef.current = query;
  const persistTimerRef = useRef<number | null>(null);

  const persistAppendixState = useCallback(() => {
    try {
      localStorage.setItem(
        APPENDIX_STORAGE_KEY,
        JSON.stringify({
          active: activeRef.current,
          query: queryRef.current,
          scrolls: scrollsRef.current,
        })
      );
    } catch {
      // ignore
    }
  }, []);

  const schedulePersist = useCallback(() => {
    if (persistTimerRef.current) window.clearTimeout(persistTimerRef.current);
    persistTimerRef.current = window.setTimeout(() => {
      persistTimerRef.current = null;
      persistAppendixState();
    }, 150);
  }, [persistAppendixState]);

  // sheet / 过滤条件变化后立刻记录
  useEffect(() => {
    schedulePersist();
  }, [active, query, schedulePersist]);

  // 卸载（切到做题等视图）前把最后的滚动位置落盘
  useEffect(
    () => () => {
      if (persistTimerRef.current) window.clearTimeout(persistTimerRef.current);
      persistAppendixState();
    },
    [persistAppendixState]
  );

  // 挂载 / 切换 sheet 时恢复该表上次的滚动位置
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = scrollsRef.current[active] ?? 0;
  }, [active]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    scrollsRef.current[activeRef.current] = el.scrollTop;
    schedulePersist();
  };

  // ---- 数据装配 ----
  const zRows = useMemo(() => Z_ROWS.filter(r => r.z.includes(query.trim())), [query]);
  const tRows = useMemo(() => T_TABLE.rows.filter(r => r.df.includes(query.trim())), [query]);
  const rRows = useMemo(() => R_TABLE.rows.filter(r => r.df.includes(query.trim())), [query]);
  const chi2Rows = useMemo(() => CHI2_TABLE.rows.filter(r => r.df.includes(query.trim())), [query]);
  const fmaxRows = useMemo(() => FMAX_TABLE.rows.filter(r => r.df.includes(query.trim())), [query]);
  const fRows = useMemo(() => F_TABLE.rows.filter(r => r.df.includes(query.trim())), [query]);
  const qRows = useMemo(() => Q_TABLE.rows.filter(r => r.df.includes(query.trim())), [query]);

  const isFiltered = query.trim().length > 0;
  const zHalf = Math.ceil(zRows.length / 2);
  const rowCount =
    active === 'z' ? (isFiltered ? zRows.length : zHalf)
    : active === 't' ? tRows.length
    : active === 'r' ? rRows.length
    : active === 'chi2' ? chi2Rows.length
    : active === 'fmax' ? fmaxRows.length * 2
    : active === 'F' ? fRows.length * 2
    : qRows.length * 2;

  const countLabel =
    active === 'z' && !isFiltered
      ? `${Z_ROWS.length} 个 z 值 · 左右双栏 ${zHalf} 行`
      : `共 ${rowCount} 行${isFiltered ? '（已过滤）' : ''}`;

  // ---- 选中逻辑 ----
  const pick = (row: string, col: number, alpha?: '05' | '01', value?: number | null) => {
    const same = !!sel && sel.row === row && sel.col === col && sel.alpha === alpha;
    if (same) {
      setSel(null);
      setMark(null);
    } else {
      setSel({ row, col, alpha });
      setMark(typeof value === 'number' && isFinite(value) ? value : null);
    }
  };
  const isCellOn = (row: string, col: number, alpha?: '05' | '01') =>
    !!sel && sel.row === row && sel.col === col && sel.alpha === alpha;

  // ---- 样式片段 ----
  // 提示：c380 自带 overflow-hidden 会成为 position:sticky 的包含块，使表头冻结失效；
  // 外层改用 overflow:clip，滚动容器不带 padding，sticky 落在 <thead> 上，表头即固定不动。
  const thBg = isDark ? 'c384' : 'c74';
  const theadCls = `c383 ${thBg}`;
  const theadSticky = 'sticky top-0 z-10';
  const rowCls = `c391 ${isDark ? 'c392' : 'c393'}`;
  const thBase = `py-3 px-2 text-center text-[18px] ${thBg}`;
  const thT = `py-1.5 px-2 text-center font-mono text-[15px] ${thBg}`;
  const tdBase =
    'py-2 px-2 text-center font-mono tabular-nums whitespace-nowrap transition-colors';
  const TD_NORMAL = 'text-[13.2px]';
  const TD_BIG = 'text-[16.5px]';

  const selCellStyle: React.CSSProperties = {
    background: isDark ? 'rgba(56,189,248,0.18)' : 'rgba(14,165,233,0.12)',
    color: isDark ? '#bae6fd' : '#075985',
    fontWeight: 700,
    boxShadow: `inset 0 0 0 1px ${isDark ? 'rgba(56,189,248,0.55)' : 'rgba(2,132,199,0.5)'}`,
  };
  const selHeadStyle: React.CSSProperties = {
    color: isDark ? '#7dd3fc' : '#0369a1',
    fontWeight: 700,
  };

  // 数据单元格（点击高亮 + 记录行/列，联动表头加粗）
  const Td: React.FC<{
    row: string;
    col: number;
    alpha?: '05' | '01';
    bold?: boolean;
    rowHead?: boolean;
    value?: number | null;
    big?: boolean;
    children: React.ReactNode;
  }> = ({ row, col, alpha, bold, rowHead, value, big, children }) => {
    const on = isCellOn(row, col, alpha);
    const headOn = !!rowHead && !!sel && sel.row === row && !on;
    return (
      <td
        className={`${tdBase} ${big ? TD_BIG : TD_NORMAL} cursor-pointer ${
          on || headOn
            ? ''
            : bold
            ? isDark
              ? 'font-semibold text-zinc-100'
              : 'font-semibold text-slate-900'
            : isDark
            ? 'text-zinc-300'
            : 'text-slate-700'
        } ${on ? '' : 'hover:bg-sky-500/[0.07]'}`}
        style={on ? selCellStyle : headOn ? selHeadStyle : undefined}
        onClick={() => pick(row, col, alpha, value)}
        title={on ? '再次点击取消高亮' : '点击高亮该值'}
      >
        {children}
      </td>
    );
  };

  // 行标签（df / z）——不可点选，但被选中行时加粗
  const TdRow = ({
    label,
    rowSpan,
    big,
    fitted,
  }: {
    label: string;
    rowSpan?: number;
    big?: boolean;
    fitted?: boolean;
  }) => {
    const on = !!sel && sel.row === label;
    return (
      <td
        rowSpan={rowSpan}
        className={`py-2 px-2 text-center font-mono ${big ? TD_BIG : TD_NORMAL} whitespace-nowrap ${
          on ? '' : isDark ? 'text-zinc-300' : 'text-slate-600'
        }`}
        style={on ? selHeadStyle : undefined}
      >
        {label}
        {fitted && (
          <sup className="ml-0.5 text-[9px] font-semibold text-amber-500" title="拟合值，非原书表数据">
            *
          </sup>
        )}
      </td>
    );
  };

  const Th: React.FC<{ col: number; className?: string; children: React.ReactNode }> = ({
    col,
    className,
    children,
  }) => (
    <th
      className={className ?? thBase}
      style={!!sel && sel.col === col ? selHeadStyle : undefined}
    >
      {children}
    </th>
  );

  const emptyRow = (cols: number) => (
    <tr className={rowCls}>
      <td
        colSpan={cols}
        className={`py-10 text-center text-xs ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}
      >
        没有匹配的自由度，请调整过滤条件。
      </td>
    </tr>
  );

  const midBorder = isDark ? 'border-l border-[#2a2e3a]' : 'border-l border-slate-200';

  // 常用临界水平：整行字号放大到 1.5 倍
  // z 表双侧：α=.05 → z=1.96；α=.02 → 2.33；α=.01 → 2.58；α=.001 → 3.30
  // z 表单侧：α=.05 → z=1.65；α=.02 → 2.05；α=.01 → 2.33；α=.001 → 3.09（2.33 与双侧 .02 共用）
  const KEY_Z = new Set(['1.65', '1.96', '2.05', '2.33', '2.58', '3.09', '3.30']);
  // z 值下划线标记：单侧单线、双侧双线；2.33 两者兼有，单线 + 双线同时标注
  const Z_ONE_SIDED = new Set(['1.65', '2.05', '2.33', '3.09']);
  const Z_TWO_SIDED = new Set(['1.96', '2.33', '2.58', '3.30']);

  const ZValue: React.FC<{ z: string; children: React.ReactNode }> = ({ z, children }) => {
    const one = Z_ONE_SIDED.has(z);
    const two = Z_TWO_SIDED.has(z);
    if (!one && !two) return <>{children}</>;
    if (one && two) {
      return (
        <span
          className="inline-block"
          style={{
            textDecorationLine: 'underline',
            textDecorationThickness: '1px',
            textUnderlineOffset: '2px',
            borderBottom: '3px double currentColor',
            paddingBottom: '2px',
          }}
        >
          {children}
        </span>
      );
    }
    return (
      <span
        style={{
          textDecorationLine: 'underline',
          textDecorationStyle: two ? 'double' : 'solid',
          textDecorationThickness: two ? '1.5px' : '1px',
          textUnderlineOffset: '3px',
        }}
      >
        {children}
      </span>
    );
  };
  // t 表：自由度逢 10 的倍数
  const KEY_T = new Set(['10', '20', '30', '40', '60', '120']);

  // ---- 各表渲染 ----
  const renderZ = () => {
    // 过滤态：单栏 4 列
    if (isFiltered) {
      return (
        <table className="c382">
          <thead className={theadSticky}>
            <tr className={theadCls}>
              <Th col={0} className={`${thBase} w-20`}>z</Th>
              <Th col={1}>主体比例 B</Th>
              <Th col={2}>尾端比例 C</Th>
              <Th col={3}>均值与 z 之间 D</Th>
            </tr>
          </thead>
          <tbody className={`divide-y ${isDark ? 'c76 divide-[#1e212b]' : 'c77 divide-slate-100'}`}>
            {zRows.length === 0 && emptyRow(4)}
            {zRows.map(r => (
              <tr key={r.z} className={rowCls}>
                <Td row={r.z} col={0} rowHead value={Number(r.z)} big={KEY_Z.has(r.z)}>
                  <ZValue z={r.z}>{r.z}</ZValue>
                </Td>
                <Td row={r.z} col={1} value={Number(r.z)} big={KEY_Z.has(r.z)}>{fmtZ(r.B)}</Td>
                <Td row={r.z} col={2} value={Number(r.z)} big={KEY_Z.has(r.z)}>{fmtZ(r.C)}</Td>
                <Td row={r.z} col={3} value={Number(r.z)} big={KEY_Z.has(r.z)}>{fmtZ(r.D)}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    }

    // 常态：左右双栏（对照原书每页 A/B/C/D 两组并排），行数减半
    const half = Math.ceil(zRows.length / 2);
    const pairs: [ZRow, ZRow | undefined][] = [];
    for (let i = 0; i < half; i++) pairs.push([zRows[i], zRows[i + half]]);

    return (
      <table className="c382">
        <thead className={theadSticky}>
          <tr className={theadCls}>
            <Th col={0}>z</Th>
            <Th col={1}>主体比例 B</Th>
            <Th col={2}>尾端比例 C</Th>
            <Th col={3}>均值与 z 之间 D</Th>
            <Th col={4} className={`${thBase} ${midBorder}`}>z</Th>
            <Th col={5}>主体比例 B</Th>
            <Th col={6}>尾端比例 C</Th>
            <Th col={7}>均值与 z 之间 D</Th>
          </tr>
        </thead>
        <tbody className={`divide-y ${isDark ? 'c76 divide-[#1e212b]' : 'c77 divide-slate-100'}`}>
          {pairs.map(([a, b], i) => (
            <tr key={i} className={rowCls}>
              <Td row={a.z} col={0} rowHead value={Number(a.z)} big={KEY_Z.has(a.z)}>
                <ZValue z={a.z}>{a.z}</ZValue>
              </Td>
              <Td row={a.z} col={1} value={Number(a.z)} big={KEY_Z.has(a.z)}>{fmtZ(a.B)}</Td>
              <Td row={a.z} col={2} value={Number(a.z)} big={KEY_Z.has(a.z)}>{fmtZ(a.C)}</Td>
              <Td row={a.z} col={3} value={Number(a.z)} big={KEY_Z.has(a.z)}>{fmtZ(a.D)}</Td>
              {b ? (
                <>
                  <Td row={b.z} col={4} rowHead value={Number(b.z)} big={KEY_Z.has(b.z)}>
                    <ZValue z={b.z}>{b.z}</ZValue>
                  </Td>
                  <Td row={b.z} col={5} value={Number(b.z)} big={KEY_Z.has(b.z)}>{fmtZ(b.B)}</Td>
                  <Td row={b.z} col={6} value={Number(b.z)} big={KEY_Z.has(b.z)}>{fmtZ(b.C)}</Td>
                  <Td row={b.z} col={7} value={Number(b.z)} big={KEY_Z.has(b.z)}>{fmtZ(b.D)}</Td>
                </>
              ) : (
                <>
                  <td className={midBorder} />
                  <td />
                  <td />
                  <td />
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  const renderSingle = (
    rows: { df: string; vals: (number | null)[] }[],
    colLabels: string[],
    fmt: (v: number | null) => string
  ) => (
    <table className="c382">
      <thead className={theadSticky}>
        <tr className={theadCls}>
          <th className={thBase}>{meta.rowLabel}</th>
          {colLabels.map((c, i) => (
            <Th key={c} col={i + 1}>{c}</Th>
          ))}
        </tr>
      </thead>
      <tbody className={`divide-y ${isDark ? 'c76 divide-[#1e212b]' : 'c77 divide-slate-100'}`}>
        {rows.length === 0 && emptyRow(1 + colLabels.length)}
        {rows.map(r => (
          <tr key={r.df} className={rowCls}>
            <TdRow label={r.df} />
            {r.vals.map((v, i) => (
              <Td key={i} row={r.df} col={i + 1} value={v}>{fmt(v)}</Td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );

  const renderDual = (
    rows: { df: string; a05: (number | null)[]; a01: (number | null)[]; fitted?: boolean }[],
    colLabels: string[],
    fmt: (v: number | null) => string
  ) => (
    <table className="c382">
      <thead className={theadSticky}>
        <tr className={theadCls}>
          <th className={thBase}>{meta.rowLabel}</th>
          <Th col={1} className={`${thBase} w-16`}>α</Th>
          {colLabels.map((c, i) => (
            <Th key={c} col={i + 2}>{c}</Th>
          ))}
        </tr>
      </thead>
      <tbody className={`divide-y ${isDark ? 'c76 divide-[#1e212b]' : 'c77 divide-slate-100'}`}>
        {rows.length === 0 && emptyRow(2 + colLabels.length)}
        {rows.map(r => (
          <React.Fragment key={r.df}>
            <tr className={rowCls}>
              <TdRow label={r.df} rowSpan={2} fitted={r.fitted} />
              <Td row={r.df} col={1} alpha="05">
                <span className={isDark ? 'text-zinc-500' : 'text-slate-400'}>.05</span>
              </Td>
              {r.a05.map((v, i) => (
                <Td key={i} row={r.df} col={i + 2} alpha="05" value={v}>{fmt(v)}</Td>
              ))}
            </tr>
            <tr className={rowCls}>
              <Td row={r.df} col={1} alpha="01">
                <span className={isDark ? 'text-zinc-500' : 'text-slate-400'}>.01</span>
              </Td>
              {r.a01.map((v, i) => (
                <Td key={i} row={r.df} col={i + 2} alpha="01" bold value={v}>{fmt(v)}</Td>
              ))}
            </tr>
          </React.Fragment>
        ))}
      </tbody>
    </table>
  );

  // t 表：表头分「单侧的比例 / 双侧的比例」两行（对照原书 B.2）
  const T_ONE_SIDED = [0.25, 0.1, 0.05, 0.025, 0.01, 0.005];
  const tagCls = `text-[13.5px] font-normal ${isDark ? 'text-zinc-500' : 'text-slate-400'}`;
  const renderT = () => (
    <table className="c382">
      <thead className={theadSticky}>
        <tr className={theadCls}>
          <th rowSpan={2} className={`${thBase} align-bottom text-[11px]`}>df</th>
          {T_ONE_SIDED.map((a, i) => (
            <Th key={a} col={i + 1} className={thT}>
              <span className={tagCls}>单侧 </span>
              {a.toFixed(3).replace(/0+$/, '')}
            </Th>
          ))}
        </tr>
        <tr className={theadCls}>
          {T_TABLE.twoSided.map((a, i) => (
            <Th key={a} col={i + 1} className={thT}>
              <span className={tagCls}>双侧 </span>
              {a.toFixed(2)}
            </Th>
          ))}
        </tr>
      </thead>
      <tbody className={`divide-y ${isDark ? 'c76 divide-[#1e212b]' : 'c77 divide-slate-100'}`}>
        {tRows.length === 0 && emptyRow(7)}
        {tRows.map(r => (
          <tr key={r.df} className={rowCls}>
            <TdRow label={r.df} big={KEY_T.has(r.df)} />
            {r.vals.map((v, i) => (
              <Td key={i} row={r.df} col={i + 1} value={v} big={KEY_T.has(r.df)}>{fmtT(v)}</Td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );

  const renderBody = () => {
    switch (active) {
      case 'z':
        return renderZ();
      case 't':
        return renderT();
      case 'r':
        return renderSingle(rRows, ['单尾 .05', '单尾 .025', '单尾 .01', '单尾 .005'], fmtRaw);
      case 'chi2':
        return renderSingle(chi2Rows, CHI2_TABLE.upper.map(a => `上尾 ${a.toFixed(3).replace(/0+$/, '')}`), fmt2);
      case 'fmax':
        return renderDual(fmaxRows, FMAX_TABLE.ks.map(k => `k=${k}`), fmtRaw);
      case 'F':
        return renderDual(fRows, F_TABLE.dfns.map(n => String(n)), fmt2);
      case 'q':
        return renderDual(qRows, Q_TABLE.ks.map(k => `k=${k}`), fmt2);
    }
  };

  return (
    <div className={`c238 ${isDark ? 'c2' : 'c368'}`}>
      {/* 顶部过滤栏：左（文本 + 子表 sheet 签）: 中（chart 层）: 右（搜索层）= 4 : 4 : 2 */}
      <div className={`c369 h-[200px] ${isDark ? 'c241' : 'c122'}`}>
        {/* 左栏（6 份）：标题 / 副标题 / 底部子表 sheet 签；份额从中栏收回，7 个带中文名的签才能排成一行 */}
        <div className="basis-0 grow-[6] min-w-0 self-stretch flex flex-col justify-between gap-2 pb-4">
          <div>
            <h1 className="c370 flex items-baseline gap-2">
              《行为科学统计精要》附录 B · 统计临界值表
              <span className="text-[11px] font-normal opacity-60">附录 B 子表 · 7 张</span>
            </h1>
            <p className={`c284 ${isDark ? 'c15' : 'c16'}`}>
              {meta.title} —— {meta.desc}
            </p>
          </div>

          <div className={`flex flex-wrap items-center gap-x-10 gap-y-1 ${isDark ? 'c15' : 'c16'}`}>
            {TABLES.map(t => {
              const Icon = t.icon;
              const isActive = t.key === active;
              return (
                <button
                  key={t.key}
                  title={`${t.label} · ${t.cn}`}
                  onClick={() => {
                    setActive(t.key);
                    setQuery('');
                    setSel(null);
                    setMark(null);
                  }}
                  className={`c416 group ${
                    isActive
                      ? isDark
                        ? 'c417'
                        : 'c418'
                      : isDark
                      ? 'c419'
                      : 'c420'
                  }`}
                >
                  <Icon className="c218 transition-colors duration-150" />
                  <span>{t.label}</span>
                  <span
                    className={`font-normal leading-none transition-colors duration-150 ${
                      isActive
                        ? isDark
                          ? 'text-sky-300'
                          : 'text-sky-600'
                        : isDark
                        ? 'text-zinc-400 group-hover:text-sky-200'
                        : 'text-slate-500 group-hover:text-sky-600'
                    }`}
                  >
                    <span className="opacity-50 transition-opacity duration-150 group-hover:opacity-90">· </span>
                    {t.alias}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 中栏（2 份）：chart 层 —— 按高度定宽（原设计），SVG 内容与文字完整不裁；
            176px 显示高度 × 200/120 的 viewBox 比例 ≈ 293px，恰好贴住 295px 的栏宽 */}
        <div className="hidden lg:flex basis-0 grow-[2] min-w-0 h-[200px] self-start -mt-6 items-center justify-center">
          <div className="h-[176px] w-full min-w-0">
            <DistributionGlyph
              kind={active}
              isDark={isDark}
              mark={mark}
              rDf={active === 'r' && sel ? Number(sel.row) : null}
            />
          </div>
        </div>

        {/* 右栏（2 份）：搜索层 + 当前表行数统计 */}
        <div className="basis-0 grow-[2] min-w-0 flex flex-col items-end justify-center gap-2">
          <div className="c333 w-full max-w-[240px]">
            <Search className={`c372 ${isDark ? 'c15' : 'c203'}`} />
            <input
              type="text"
              placeholder="按自由度 / z 值过滤…"
              value={query}
              onChange={e => {
                setQuery(e.target.value);
                setSel(null);
                setMark(null);
              }}
              className={`c373 w-full ${isDark ? 'c374' : 'c375'}`}
            />
          </div>
          <span className={`text-[10.5px] ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>
            {meta.cn} · {countLabel}
          </span>
        </div>
      </div>

      {/* 主表格：滚动容器不带内边距，内边距放在内层，表头贴顶冻结 */}
      <div ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-auto table-scroll">
        <div className="p-6">
          <div className={`c380 ${isDark ? 'c381' : 'c122'}`} style={{ overflow: 'clip' }}>
            {renderBody()}
          </div>
          <p className={`c284 mt-3 leading-relaxed ${isDark ? 'c15' : 'c16'}`}>
            说明：{meta.note}
            {active === 'z' && ' 常用临界值整行放大显示：单下划线 = 单侧 α 临界 z，双下划线 = 双侧 α 临界 z。'}
            <br />
            点击任意数值单元格可高亮该值，并加粗对应的行 / 列表头；再次点击取消。数据提取自《Essentials of Statistics for the Behavioral Sciences (8e, 2016)》附录 B.1–B.7，并经 scipy 逐格校验（提取损坏处已按分布精确值修复）。
          </p>
        </div>
      </div>
    </div>
  );
};
