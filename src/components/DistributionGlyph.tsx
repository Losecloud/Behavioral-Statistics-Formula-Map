import React from 'react';
import { R_TABLE } from '../data/appendixTables';

export type GlyphKind = 'z' | 't' | 'fmax' | 'F' | 'q' | 'r' | 'chi2';

interface GlyphProps {
  kind: GlyphKind;
  isDark: boolean;
  /** 点选的单元格数值：图上读数切换为该值，并标出其位置 */
  mark?: number | null;
  /** r 表：当前选中的行自由度 df = n − 2；不传则用示例自由度 */
  rDf?: number | null;
}

/* ---------- 紧凑横版画布（200 × 108，横向比例为 z/t 曲线的两倍，呈现更扁的分布） ---------- */
const W = 200;
const H = 108;
const SAFE = 6;    // viewBox 上下各留 6 个单位，变量名 / 读数的字形不会顶出画布被裁
const PAD = 12;    // 左右留白（收窄到 6%，让密度曲线尽量铺满画布宽度）
const BASE = 78;   // 基线
const TOP = 30;    // 峰值
const FS = 18;     // 文字字号
const PLOT_W = W - PAD * 2;
const PLOT_H = BASE - TOP;
const N = 120;

interface Shape {
  f: (x: number) => number;
  xmin: number;
  xmax: number;
  /** 临界值位置（与曲线同一坐标） */
  crit: number[];
  mode: 'two' | 'right';
  /** 图上默认读数（临界值） */
  ref: string;
  xLabel: string;
  /** 变量名下方的小字注解（如 r 图的自由度） */
  sub?: string;
  caption: string;
}

/** 未点选 r 表行时使用的示例自由度 */
const R_DEFAULT_DF = 10;

/**
 * ρ = 0 时 Pearson r 的抽样分布（不是标准正态，但同样是左右对称的钟形）。
 *   精确密度 f(r) ∝ (1 − r²)^(df/2 − 1)，df = n − 2，定义域 r ∈ (−1, 1)；
 *   df 较大时近似 N(0, 1/df)，所以曲线形状与 z / t 一致，只是两端被 ±1 截断为 0。
 * 横轴只取 ±3.2σ 的窗口，两端密度≈0，曲线自然落回基线——
 * 之前直接把 exp(−x²/2) 铺在 [−1, 1] 上，等于只截下钟形顶部一小段，
 * 两端悬空、阴影变成两大块，看起来才会像个「拱门」。
 * df ≤ 3 时精确密度是 U 形/均匀分布，不适合做临界值示意，改用同方差的正态近似。
 */
const makeRShape = (df?: number | null): Shape => {
  const raw = typeof df === 'number' && isFinite(df) ? Math.round(df) : R_DEFAULT_DF;
  const matched = R_TABLE.rows.some(r => Number(r.df) === raw);
  const d = matched ? raw : R_DEFAULT_DF;
  const sigma = 1 / Math.sqrt(d + 1);
  const xmax = Math.min(1, 3.2 * sigma);
  const expo = d / 2 - 1;
  const f = expo >= 1
    ? (x: number) => Math.pow(Math.max(0, 1 - x * x), expo)
    : (x: number) => Math.exp(-(x * x) / (2 * sigma * sigma));
  // 单尾 .025 列 = 双尾 α = .05 的临界值
  const c = R_TABLE.rows.find(r => Number(r.df) === d)?.vals[1] ?? 0.576;
  return {
    f,
    xmin: -xmax, xmax,
    crit: [-c, c], mode: 'two',
    ref: '±' + c.toFixed(3).replace(/^0/, ''),
    xLabel: 'r',
    sub: `df=${d}`,
    caption: `r 抽样分布（ρ=0, df=${d}）· 双侧 α/2`,
  };
};

const SHAPES: Record<GlyphKind, Shape> = {
  z: {
    f: x => Math.exp((-x * x) / 2),
    xmin: -3.4, xmax: 3.4, crit: [-1.96, 1.96], mode: 'two',
    ref: '±1.96', xLabel: 'z', caption: '标准正态分布 · 双侧 α/2',
  },
  t: {
    f: x => Math.exp((-x * x) / 2),
    xmin: -3.4, xmax: 3.4, crit: [-2.571, 2.571], mode: 'two',
    ref: '±2.571', xLabel: 't', caption: 't 分布（df=5）· 双侧 α/2',
  },
  fmax: {
    f: x => x * Math.pow(1 + 0.4 * x, -7),
    xmin: 0, xmax: 6, crit: [3.48], mode: 'right',
    ref: '3.48', xLabel: 'Fmax', caption: '方差比 · 右尾 α',
  },
  F: {
    f: x => Math.pow(x, 1.5) * Math.pow(1 + 0.25 * x, -12.5),
    xmin: 0, xmax: 6, crit: [2.71], mode: 'right',
    ref: '2.71', xLabel: 'F', caption: 'F 分布 · 右尾 α',
  },
  q: {
    f: x => Math.pow(x, 3) * Math.exp(-x / 0.8),
    xmin: 0, xmax: 12, crit: [3.58], mode: 'right',
    ref: '3.58', xLabel: 'q', caption: '极差/标准误 · 右尾 α',
  },
  r: makeRShape(),
  chi2: {
    f: x => x * Math.exp(-x / 2),
    xmin: 0, xmax: 18, crit: [9.49], mode: 'right',
    ref: '9.49', xLabel: 'χ²', caption: 'χ² 分布 · 右尾 α',
  },
};

/** 读数格式化：按数值量级保留 2~4 位有效小数 */
const fmtMark = (v: number): string => {
  const a = Math.abs(v);
  if (a >= 100) return String(Math.round(v));
  if (a >= 10) return v.toFixed(2);
  if (a >= 1) return v.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
  return v.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
};

export const DistributionGlyph: React.FC<GlyphProps> = ({ kind, isDark, mark = null, rDf = null }) => {
  const s = kind === 'r' ? makeRShape(rDf) : SHAPES[kind];
  const c = isDark
    ? { stroke: '#38bdf8', fill: 'rgba(56,189,248,0.28)', axis: '#52525b', tick: '#a1a1aa', text: '#e4e4e7', accent: '#d4d4d8', mark: '#fbbf24' }
    : { stroke: '#0284c7', fill: 'rgba(2,132,199,0.18)', axis: '#94a3b8', tick: '#475569', text: '#1e293b', accent: '#334155', mark: '#b45309' };

  const X = (x: number) => PAD + ((x - s.xmin) / (s.xmax - s.xmin)) * PLOT_W;

  let peak = 0;
  for (let i = 0; i <= N; i++) {
    const v = s.xmin + ((s.xmax - s.xmin) * i) / N;
    const d = s.f(v);
    if (d > peak) peak = d;
  }
  const Y = (v: number) => BASE - (v / (peak || 1)) * PLOT_H;

  // 密度曲线
  let line = '';
  for (let i = 0; i <= N; i++) {
    const v = s.xmin + ((s.xmax - s.xmin) * i) / N;
    line += (i === 0 ? 'M' : ' L') + X(v).toFixed(2) + ' ' + Y(s.f(v)).toFixed(2);
  }

  // 临界区域阴影
  const shade = (from: number, to: number) => {
    let d = 'M ' + X(from).toFixed(2) + ' ' + BASE;
    const n = 40;
    for (let i = 0; i <= n; i++) {
      const v = from + ((to - from) * i) / n;
      d += ' L ' + X(v).toFixed(2) + ' ' + Y(s.f(v)).toFixed(2);
    }
    d += ' L ' + X(to).toFixed(2) + ' ' + BASE + ' Z';
    return d;
  };

  // 点选值
  const marked = typeof mark === 'number' && isFinite(mark);
  const inRange = marked && (mark as number) >= s.xmin && (mark as number) <= s.xmax;
  const mv = marked ? Math.min(Math.max(mark as number, s.xmin), s.xmax) : 0;
  const mx = marked ? X(mv) : 0;
  const my = inRange ? Y(s.f(mv)) : BASE;

  // 阴影范围：未选中时按默认临界值；选中后按点选值重新划定，超出范围则不再显示
  const shades = marked
    ? inRange
      ? s.mode === 'two'
        ? [shade(s.xmin, -Math.abs(mv)), shade(Math.abs(mv), s.xmax)]
        : [shade(mv, s.xmax)]
      : []
    : s.mode === 'two'
    ? [shade(s.xmin, s.crit[0]), shade(s.crit[1], s.xmax)]
    : [shade(s.crit[0], s.xmax)];

  const readout = marked ? fmtMark(mark as number) : s.ref;

  return (
    <svg
      viewBox={`0 -${SAFE} ${W} ${H + SAFE * 2}`}
      className="block h-full w-auto max-w-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={s.caption}
    >
      {/* 临界区域 */}
      {shades.map((d, i) => (
        <path key={i} d={d} fill={c.fill} />
      ))}
      {/* 密度曲线 */}
      <path d={line} fill="none" stroke={c.stroke} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
      {/* 基线 */}
      <line x1={PAD} y1={BASE} x2={W - PAD} y2={BASE} stroke={c.axis} strokeWidth={1} />
      {/* 临界值虚线：未点选时显示默认临界值；点选后只保留所选值的标线 */}
      {!marked &&
        s.crit.map((x, i) => (
          <line
            key={i}
            x1={X(x)} y1={Y(s.f(x))} x2={X(x)} y2={BASE}
            stroke={c.stroke} strokeWidth={1} strokeDasharray="2.5 2" opacity={0.9}
          />
        ))}

      {/* 点选值：主边界为完整黄色虚线；双侧分布的另一侧用恰好围住阴影的短虚线 */}
      {marked && (
        <g>
          <line x1={mx} y1={TOP - 4} x2={mx} y2={BASE} stroke={c.mark} strokeWidth={1.4} strokeDasharray="3 2.5" />
          {inRange && s.mode === 'two' && (
            <line
              x1={X(-mv)} y1={Y(s.f(-mv))} x2={X(-mv)} y2={BASE}
              stroke={c.mark} strokeWidth={1.1} strokeDasharray="2.5 2" opacity={0.75}
            />
          )}
          {inRange && <circle cx={mx} cy={my} r={2.6} fill={c.mark} />}
        </g>
      )}

      {/* 变量名（左上） */}
      <text x={2} y={15} fontSize={FS} fill={c.accent} fontStyle="italic" fontFamily="ui-serif, Georgia, serif">
        {s.xLabel}
      </text>
      {s.sub && (
        <text x={2} y={28} fontSize={10} fill={c.tick} fontFamily="ui-monospace, SFMono-Regular, monospace">
          {s.sub}
        </text>
      )}

      {/* 读数：默认临界值，点选后变为所点值 */}
      <text
        x={W / 2} y={BASE + 20}
        textAnchor="middle" fontSize={FS} fontWeight={700}
        fontFamily="ui-monospace, SFMono-Regular, monospace"
        fill={marked ? c.mark : c.text}
      >
        {marked && !inRange ? `›${readout}` : readout}
      </text>
    </svg>
  );
};
