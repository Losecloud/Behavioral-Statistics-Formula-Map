import React, { useMemo } from 'react';
import katex from 'katex';

interface MathViewProps {
  math: string;
  block?: boolean;
  className?: string;
}

/** 按顶层逗号、分号、\quad、\qquad 切分公式，避免拆到括号或上下标内部 */
const splitFormula = (latex: string): { text: string; sep: string }[] => {
  const parts: { text: string; sep: string }[] = [];
  let depth = 0;
  let start = 0;
  let i = 0;
  while (i < latex.length) {
    if (latex[i] === '\\') {
      if (depth === 0 && latex.startsWith('\\qquad', i)) {
        parts.push({ text: latex.slice(start, i), sep: '\\qquad' });
        i += 6;
        start = i;
        continue;
      }
      if (depth === 0 && latex.startsWith('\\quad', i)) {
        parts.push({ text: latex.slice(start, i), sep: '\\quad' });
        i += 5;
        start = i;
        continue;
      }
      // 跳过 LaTeX 命令，避免把 \, \; 当作分隔符
      i += 2;
      continue;
    }
    const ch = latex[i];
    if (ch === '{' || ch === '(' || ch === '[') depth += 1;
    else if (ch === '}' || ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    else if (depth === 0 && (ch === ',' || ch === ';')) {
      parts.push({ text: latex.slice(start, i), sep: ch });
      i += 1;
      start = i;
      continue;
    }
    i += 1;
  }
  parts.push({ text: latex.slice(start), sep: '' });
  return parts;
};

/** 找到顶层（不在括号/上下标内）的第一个等号 */
const findTopLevelChar = (text: string, target: string, fromEnd = false): number => {
  let depth = 0;
  let found = -1;
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '\\') {
      i += 1;
      continue;
    }
    const ch = text[i];
    if (ch === '{' || ch === '(' || ch === '[') depth += 1;
    else if (ch === '}' || ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    else if (ch === target && depth === 0) {
      if (!fromEnd) return i;
      found = i;
    }
  }
  return found;
};

/** 去掉左侧的中文/文字标签与显式间距，只保留可加粗的数学符号 */
const stripLeadingText = (text: string): string => {
  let result = text.trim();
  const leading = /^(?:\\text\s*\{[^{}]*\}|\\[ ,;:!]|~)/;
  while (leading.test(result)) {
    result = result.replace(leading, '').trim();
  }
  return result;
};

/** 去掉花括号内容，用于判断符号顶层是否混有文字或关系符 */
const stripBracedGroups = (text: string): string => {
  let result = text;
  let previous = '';
  while (result !== previous) {
    previous = result;
    result = result.replace(/\{[^{}]*\}/g, '');
  }
  return result;
};

/** 给每段等式的左侧（求解项）加粗；无法可靠识别时保持原样 */
const boldSegmentLhs = (segment: string): string => {
  const eq = findTopLevelChar(segment, '=');
  if (eq < 0) return segment;

  let prefix = segment.slice(0, eq);
  const colon = findTopLevelChar(prefix, ':', true);
  if (colon >= 0) prefix = prefix.slice(colon + 1);

  const symbol = stripLeadingText(prefix);
  if (!symbol) return segment;

  const topLevel = stripBracedGroups(symbol);
  // 纯文字标签、条件或区间（如 > 2σ、±1σ、2×2 时）不是「求解项」，不加粗
  if (topLevel.includes('\\text') || /^[([{<>=]/.test(topLevel)) return segment;
  if (/^(?:\\pm|\\ge|\\le|\\approx|\\neq|\\equiv|\d)/.test(topLevel)) return segment;

  const start = segment.slice(0, eq).trimEnd().length - symbol.length;
  return `${segment.slice(0, start)}\\boldsymbol{${symbol}}${segment.slice(eq)}`;
};

/**
 * 公式求解项加粗：每个等式的左侧符号用 \boldsymbol 强调，
 * 便于一眼区分「要求什么」与右侧计算过程。
 */
const boldFormulaLhs = (latex: string): string => {
  if (!latex || !latex.includes('=')) return latex;
  return splitFormula(latex)
    .map(part => boldSegmentLhs(part.text) + part.sep)
    .join('');
};

export const MathView: React.FC<MathViewProps> = ({ math, block = false, className = '' }) => {
  const html = useMemo(() => {
    try {
      const formatted = boldFormulaLhs(math);
      return katex.renderToString(formatted, {
        displayMode: block,
        throwOnError: false,
        output: 'htmlAndMathml',
        // 公式里混排中文属正常用法，关闭严格模式的 Unicode 文本告警
        strict: 'ignore',
      });
    } catch {
      return math;
    }
  }, [math, block]);

  return (
    <span
      className={`c237 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface RichTextProps {
  text: string;
  className?: string;
}

// 名称里需要按 LaTeX 排版的统计符号（避免匹配到 ANOVA、Tukey、Cramér's 等英文单词）
const NAME_MATH_PATTERN = new RegExp(
  [
    'F\\s*=\\s*t²',
    'β\\s*=\\s*r',
    'r\\s*→\\s*t',
    'A×B',
    'S_(?:est|MD|xy)',
    'σ_xy',
    'r_s',
    'f_e',
    's_r',
    'SS(?:总|间|内|回归|残差)',
    '偏?η²',
    't²',
    'r²',
    '(?<![A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u00FF])F-Max(?![A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u00FF])',
    '(?<![A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u00FF])(?:SS|MS|SP|σ|ρ|φ|η|β|N|G|T|F|D|A|B|V|K|z|t|r|d)(?![A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u00FF])',
  ].join('|'),
  'g'
);

/** 把名称中的符号 token 转成 KaTeX 写法 */
const nameTokenToLatex = (token: string): string => {
  const ssCn = token.match(/^(SS)(总|间|内|回归|残差)$/);
  if (ssCn) return `${ssCn[1]}_{\\text{${ssCn[2]}}}`;
  if (token === 'A×B') return 'A \\times B';
  if (token === 'S_est') return 'S_{est}';
  if (token === 'S_MD') return 'S_{MD}';
  if (token === 'S_xy') return 'S_{xy}';
  if (token === 'σ_xy') return '\\sigma_{xy}';
  if (token === 'F-Max') return 'F_{max}';
  if (token === '偏η²') return '\\text{偏}\\eta^2';
  return token
    .replace(/η/g, '\\eta')
    .replace(/σ/g, '\\sigma')
    .replace(/ρ/g, '\\rho')
    .replace(/φ/g, '\\phi')
    .replace(/β/g, '\\beta')
    .replace(/²/g, '^2')
    .replace(/\s*→\s*/g, ' \\to ')
    .replace(/\s*=\s*/g, ' = ');
};

/**
 * 把公式名称里的统计符号自动包成 $...$（如「回归估计标准误 (S_est)」→「回归估计标准误 ($S_{est}$)」），
 * 交给 RichText 渲染，保证卡片标题与公式区的排版一致。
 */
export const nameToRichText = (name: string): string =>
  (name || '').replace(NAME_MATH_PATTERN, token => `$${nameTokenToLatex(token)}$`);

/**
 * 把卡片右侧的简称别名转成 KaTeX 写法：
 * RMSE → \mathrm{RMSE}，MSE → \mathrm{MSE}，SSE_k → \mathrm{SSE}_{k}，η² → \eta^2。
 */
export const aliasToLatex = (alias: string): string => {
  if (alias === '偏η²') return '\\text{偏}\\eta^2';
  const greek = alias
    .replace(/η/g, '\\eta')
    .replace(/σ/g, '\\sigma')
    .replace(/ρ/g, '\\rho')
    .replace(/φ/g, '\\phi')
    .replace(/β/g, '\\beta')
    .replace(/χ/g, '\\chi');
  if (greek !== alias) return greek.replace(/²/g, '^2');

  const matched = alias.match(/^([A-Za-z0-9]+?)(?:_([A-Za-z0-9]+))?(²)?$/);
  if (matched) {
    const [, base, sub, sup] = matched;
    // 两个及以上字母、或“字母+数字”的缩写保持正体
    const styled = /^[A-Za-z]{2,}$/.test(base) || /^[A-Za-z]\d+$/.test(base)
      ? `\\mathrm{${base}}`
      : base;
    return `${styled}${sub ? `_{${sub}}` : ''}${sup ? '^2' : ''}`;
  }
  return `\\text{${alias}}`;
};
/**
 * 行内富文本：把 $...$ 片段交给 KaTeX 渲染，其余部分按纯文本输出。
 * 用于 summary / examPitfall / 连线标签等「中文 + 公式」混排字段。
 */
export const RichText: React.FC<RichTextProps> = ({ text, className = '' }) => {
  const segments = useMemo(() => {
    const source = text || '';
    const result: { value: string; isMath: boolean; bold: boolean }[] = [];
    let index = 0;
    let bold = false;

    while (index < source.length) {
      // ** 强调标记单独切换加粗状态，可跨越 $...$ 数学片段
      if (source.startsWith('**', index)) {
        bold = !bold;
        index += 2;
        continue;
      }
      if (source[index] === '$') {
        const end = source.indexOf('$', index + 1);
        if (end === -1) {
          result.push({ value: source.slice(index), isMath: false, bold });
          break;
        }
        result.push({ value: source.slice(index + 1, end), isMath: true, bold });
        index = end + 1;
        continue;
      }
      let next = index;
      while (next < source.length && source[next] !== '$' && !source.startsWith('**', next)) {
        next += 1;
      }
      result.push({ value: source.slice(index, next), isMath: false, bold });
      index = next;
    }

    return result;
  }, [text]);

  return (
    <span className={className}>
      {segments.map((seg, i) => {
        if (seg.isMath && seg.value) {
          return seg.bold ? (
            <strong key={i} className="font-semibold">
              <MathView math={seg.value} />
            </strong>
          ) : (
            <MathView key={i} math={seg.value} />
          );
        }
        return seg.bold ? (
          <strong key={i} className="font-semibold">
            {seg.value}
          </strong>
        ) : (
          <React.Fragment key={i}>{seg.value}</React.Fragment>
        );
      })}
    </span>
  );
};
