import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import {
  Shuffle,
  Eye,
  EyeOff,
  Check,
  X,
  Image as ImageIcon,
  Layers,
  RotateCcw,
  Sparkles,
  Target,
  BookOpen,
  ZoomIn,
  ChevronRight,
  ChevronLeft,
  Search,
  Info,
  Star,
} from 'lucide-react';
import {
  PRACTICE_CHAPTERS,
  PRACTICE_QUESTIONS,
  type PracticeQuestion,
  type Tier,
} from '../data/practiceData';
import { PRACTICE_IMAGES } from '../data/practiceImages';

/* ------------------------------------------------------------------ *
 * 页面骨架与「附录数值表」一致：顶部过滤栏（标题 / sheet 签 / 统计）
 * + 下方 flex-1 的主内容滚动区。本页把主表格换成题目卡片与练习记录。
 * ------------------------------------------------------------------ */

type TierFilter = 'random' | Tier;
/** 章节可多选：'random' = 全部 15 章；数组 = 选中的章节（升序、已去重、非空） */
type ChapterFilter = 'random' | number[];
type Verdict = 'right' | 'wrong';

/** 前 4 章为基础章节：对半分且不设困难；困难只来自第 5–15 章的高三分位 */
const BASIC_CHAPTER_COUNT = 4;

const TIER_META: Record<Tier | 'random', { label: string; hint: string }> = {
  random: { label: '随机', hint: '不分难度，从全部题目中抽取' },
  easy: { label: '简单', hint: '第 1–4 章前半 · 第 5–15 章低三分位' },
  medium: { label: '中等', hint: '第 1–4 章后半 · 第 5–15 章中三分位' },
  hard: { label: '困难', hint: '仅第 5–15 章高三分位（前 4 章不设困难）' },
};

const TIER_BADGE: Record<Tier, { light: string; dark: string; label: string }> = {
  easy: {
    label: '简单',
    light: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dark: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  },
  medium: {
    label: '中等',
    light: 'bg-amber-50 text-amber-700 border-amber-200',
    dark: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  },
  hard: {
    label: '困难',
    light: 'bg-rose-50 text-rose-700 border-rose-200',
    dark: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
  },
};

/* ---------------- 全库搜索索引 ----------------
 * 只索引题干 / 答案的纯文本（保留公式源码、去掉 markdown 记号），
 * 外加题号、章节名与题型，方便凭「有印象的几个字」或题号直接定位。
 * 搜索不受难度 / 章节筛选限制：定向找题时不应被当前练习范围挡住。 */
const plainText = (parts: PracticeQuestion['stem']) =>
  parts
    .filter(p => p.k === 't')
    .map(p => p.v.replace(/\*\*/g, '').replace(/\$/g, ''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

const SEARCH_INDEX = PRACTICE_QUESTIONS.map(q => {
  const excerpt = plainText(q.stem);
  return {
    q,
    excerpt,
    hay: [q.id, `第${q.chapter}章`, q.chapterName, q.type, excerpt, plainText(q.answer)]
      .join(' ')
      .toLowerCase(),
  };
});
const EXCERPTS = new Map(SEARCH_INDEX.map(x => [x.q.id, x.excerpt]));

/** 盲测时结果列表不能泄露章号：题干摘录里的「11-19」「第 11 章」一律打码 */
const safeExcerpt = (id: string, masked: boolean, max = 34) => {
  let s = EXCERPTS.get(id) ?? '';
  if (masked) {
    s = s
      .replace(/第?\s*\d+\s*[-–]\s*\d+\s*章?/g, '••••')
      .replace(/第\s*\d+\s*章/g, '••••');
  }
  return s.length > max ? `${s.slice(0, max)}…` : s;
};

/** 行内公式：不用 MathView 的「等号左侧加粗」逻辑，保持题干原貌 */
const MathSpan: React.FC<{ tex: string }> = ({ tex }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        throwOnError: false,
        strict: 'ignore',
        output: 'htmlAndMathml',
      });
    } catch {
      return '';
    }
  }, [tex]);
  if (!html) return <code className="font-mono text-[0.92em]">${tex}$</code>;
  return <span className="px-[1px]" dangerouslySetInnerHTML={{ __html: html }} />;
};

/** 中文 + $...$ 公式 + **加粗** 混排渲染 */
const renderTokens = (text: string, keyPrefix: string): React.ReactNode[] => {
  const out: React.ReactNode[] = [];
  let buf = '';
  let i = 0;
  const flush = () => {
    if (buf) {
      out.push(<React.Fragment key={`${keyPrefix}-t${out.length}`}>{buf}</React.Fragment>);
      buf = '';
    }
  };
  while (i < text.length) {
    if (text.startsWith('**', i)) {
      const end = text.indexOf('**', i + 2);
      if (end > i) {
        flush();
        out.push(
          <strong key={`${keyPrefix}-b${out.length}`} className="font-semibold">
            {renderTokens(text.slice(i + 2, end), `${keyPrefix}-b${out.length}`)}
          </strong>
        );
        i = end + 2;
        continue;
      }
    }
    if (text[i] === '$') {
      const end = text.indexOf('$', i + 1);
      if (end > i) {
        flush();
        out.push(<MathSpan key={`${keyPrefix}-m${out.length}`} tex={text.slice(i + 1, end)} />);
        i = end + 1;
        continue;
      }
    }
    buf += text[i];
    i += 1;
  }
  flush();
  return out;
};

interface RichBodyProps {
  parts: PracticeQuestion['stem'];
  isDark: boolean;
  /** 章节盲测：隐藏插图文件名（ex15_q12.png 里的章号会泄露出处） */
  masked?: boolean;
  onZoom: (src: string) => void;
}

/** 题干 / 答案共用：文本段逐行排布，插图段按原位置插入 */
const RichBody: React.FC<RichBodyProps> = ({ parts, isDark, masked = false, onZoom }) => (
  <div className="space-y-1.5">
    {parts.map((part, idx) =>
      part.k === 't' ? (
        <p key={idx} className="leading-[1.85] text-[14.5px]">
          {renderTokens(part.v, `p${idx}`)}
        </p>
      ) : (
        <figure key={idx} className="my-3">
          <button
            type="button"
            onClick={() => {
              const src = PRACTICE_IMAGES[part.v];
              if (src) onZoom(src);
            }}
            className={`group relative block max-w-full overflow-hidden rounded-lg border p-1.5 transition-shadow hover:shadow-md ${
              isDark ? 'border-[#2b313f] bg-white' : 'border-slate-200 bg-white'
            }`}
            title="点击放大查看插图"
          >
            {PRACTICE_IMAGES[part.v] ? (
              <img
                src={PRACTICE_IMAGES[part.v]}
                alt={masked ? '练习题插图' : `练习题插图 ${part.v}`}
                className="block max-h-[420px] max-w-full object-contain"
                loading="lazy"
              />
            ) : (
              <span className="text-xs text-slate-400">{masked ? '插图缺失' : `插图缺失：${part.v}`}</span>
            )}
            <span className="absolute right-2 top-2 flex items-center gap-1 rounded bg-slate-900/70 px-1.5 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
              <ZoomIn className="h-3 w-3" /> 放大
            </span>
          </button>
          <figcaption className={`mt-1 flex items-center gap-1 text-[10.5px] ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>
            <ImageIcon className="h-3 w-3" /> 原书插图{masked ? ' · 编号已隐藏' : ` · ${part.v}`}
          </figcaption>
        </figure>
      )
    )}
  </div>
);

const StatBox: React.FC<{ label: string; value: string | number; isDark: boolean }> = ({
  label,
  value,
  isDark,
}) => (
  <div className={`rounded-lg border px-3 py-2 ${isDark ? 'border-[#262b38] bg-[#12151d]' : 'border-slate-200 bg-slate-50'}`}>
    <div className={`text-[10.5px] ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>{label}</div>
    <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums">{value}</div>
  </div>
);

/* ---------------- 练习进度缓存 ----------------
 * 顶层 App 里各 Sheet 是条件渲染，切到别的 Sheet 会卸载本组件；只靠组件内
 * state 会丢掉「难度 / 练习章节 / 当前抽中题目」。这里把进度存进 localStorage，
 * 并留一份模块级内存快照：localStorage 被禁用时（部分 file:// / 隐私模式）
 * 至少能保证同一次运行内切换 Sheet 回来不丢状态。
 * 题目只存 id，恢复时回查题库，避免把题干与插图引用整块塞进存储。 */
const PRACTICE_STATE_KEY = 'stats-formula-map:practice-state:v1';
const QUESTION_BY_ID = new Map(PRACTICE_QUESTIONS.map(q => [q.id, q]));
const CHAPTER_IDS = new Set(PRACTICE_CHAPTERS.map(c => c.id));
const TIER_FILTERS: TierFilter[] = ['random', 'easy', 'medium', 'hard'];

interface PracticeSnapshot {
  tierFilter: TierFilter;
  chapterFilter: ChapterFilter;
  currentId: string | null;
  answerText: string;
  showAnswer: boolean;
  revealed: boolean;
  drawCount: number;
  records: Record<string, Verdict>;
  recentIds: string[];
  /** 收藏的题目：独立于「最近抽过」，不会被抽题轮换挤掉 */
  favoriteIds: string[];
  seenIds: string[];
  query: string;
  searchIndex: number;
}

const emptySnapshot = (): PracticeSnapshot => ({
  tierFilter: 'random',
  chapterFilter: 'random',
  currentId: null,
  answerText: '',
  showAnswer: false,
  revealed: false,
  drawCount: 0,
  records: {},
  recentIds: [],
  favoriteIds: [],
  seenIds: [],
  query: '',
  searchIndex: 0,
});

let memorySnapshot: PracticeSnapshot | null = null;

/** 题库重新生成 / 缓存损坏时都要安全回落，绝不让旧数据把页面搞崩 */
const normalizeSnapshot = (raw: unknown): PracticeSnapshot => {
  const base = emptySnapshot();
  if (!raw || typeof raw !== 'object') return base;
  const o = raw as Record<string, unknown>;
  const validIds = (v: unknown, limit: number) =>
    Array.isArray(v)
      ? v.filter((id): id is string => typeof id === 'string' && QUESTION_BY_ID.has(id)).slice(0, limit)
      : [];
  const records: Record<string, Verdict> = {};
  if (o.records && typeof o.records === 'object') {
    Object.entries(o.records as Record<string, unknown>).forEach(([id, verdict]) => {
      if (QUESTION_BY_ID.has(id) && (verdict === 'right' || verdict === 'wrong')) {
        records[id] = verdict;
      }
    });
  }
  const chapter = o.chapterFilter;
  let chapterFilter: ChapterFilter = base.chapterFilter;
  if (chapter === 'random') {
    chapterFilter = 'random';
  } else if (typeof chapter === 'number' && CHAPTER_IDS.has(chapter)) {
    // 兼容旧版「单选章节」缓存
    chapterFilter = [chapter];
  } else if (Array.isArray(chapter)) {
    const ids = [...new Set(
      chapter.filter((id): id is number => typeof id === 'number' && CHAPTER_IDS.has(id))
    )].sort((a, b) => a - b);
    // 选满 15 章等价于「全部」，统一收敛成 random，盲测等行为才不会漂
    if (ids.length === PRACTICE_CHAPTERS.length) chapterFilter = 'random';
    else if (ids.length) chapterFilter = ids;
  }
  return {
    tierFilter: TIER_FILTERS.includes(o.tierFilter as TierFilter)
      ? (o.tierFilter as TierFilter) : base.tierFilter,
    chapterFilter,
    currentId: typeof o.currentId === 'string' && QUESTION_BY_ID.has(o.currentId)
      ? o.currentId : null,
    answerText: typeof o.answerText === 'string' ? o.answerText.slice(0, 20000) : '',
    showAnswer: o.showAnswer === true,
    revealed: o.revealed === true,
    drawCount: typeof o.drawCount === 'number' && Number.isFinite(o.drawCount)
      ? Math.max(0, Math.floor(o.drawCount)) : 0,
    records,
    recentIds: validIds(o.recentIds, 12),
    favoriteIds: validIds(o.favoriteIds, PRACTICE_QUESTIONS.length),
    seenIds: validIds(o.seenIds, PRACTICE_QUESTIONS.length),
    query: typeof o.query === 'string' ? o.query.slice(0, 120) : '',
    searchIndex: typeof o.searchIndex === 'number' && Number.isFinite(o.searchIndex)
      ? Math.max(0, Math.floor(o.searchIndex)) : 0,
  };
};

const readSnapshot = (): PracticeSnapshot => {
  try {
    const raw = localStorage.getItem(PRACTICE_STATE_KEY);
    if (raw) {
      const parsed = normalizeSnapshot(JSON.parse(raw));
      memorySnapshot = parsed;
      return parsed;
    }
  } catch {
    // localStorage 不可用：退回内存快照
  }
  return memorySnapshot ? { ...memorySnapshot } : emptySnapshot();
};

const writeSnapshot = (snapshot: PracticeSnapshot) => {
  memorySnapshot = snapshot;
  try {
    localStorage.setItem(PRACTICE_STATE_KEY, JSON.stringify(snapshot));
  } catch {
    // 写不进本地存储时内存快照仍可支撑本次运行内的 Sheet 切换
  }
};

interface PracticeViewProps {
  theme: 'dark' | 'light';
}

export const PracticeView: React.FC<PracticeViewProps> = ({ theme }) => {
  const isDark = theme === 'dark';

  // 一次性读入缓存，供下面所有 state 做初始值；切换 Sheet 回来 / 重新打开都会走这里
  const [initial] = useState<PracticeSnapshot>(readSnapshot);

  const [tierFilter, setTierFilter] = useState<TierFilter>(initial.tierFilter);
  const [chapterFilter, setChapterFilter] = useState<ChapterFilter>(initial.chapterFilter);
  const [current, setCurrent] = useState<PracticeQuestion | null>(
    initial.currentId ? QUESTION_BY_ID.get(initial.currentId) ?? null : null
  );
  const [answerText, setAnswerText] = useState(initial.answerText);
  const [showAnswer, setShowAnswer] = useState(initial.showAnswer);
  const [drawCount, setDrawCount] = useState(initial.drawCount);
  const [records, setRecords] = useState<Record<string, Verdict>>(initial.records);
  const [recent, setRecent] = useState<PracticeQuestion[]>(() =>
    initial.recentIds
      .map(id => QUESTION_BY_ID.get(id))
      .filter((q): q is PracticeQuestion => Boolean(q))
  );
  /** 收藏题目 id：新收藏排在最前；抽题轮换不会影响它 */
  const [favoriteIds, setFavoriteIds] = useState<string[]>(initial.favoriteIds);
  const [zoomed, setZoomed] = useState<string | null>(null);
  /** 右上角 info：练习规则说明改为弹窗，避免正文底部堆一大段文字 */
  const [showHelp, setShowHelp] = useState(false);
  /** 章节盲测：用户手动点眼睛才会揭开题号与章名，换一题自动重新遮住 */
  const [revealed, setRevealed] = useState(initial.revealed);
  /** 搜索：query 是输入值，debounced 才是真正用于匹配的值 */
  const [query, setQuery] = useState(initial.query);
  const [debounced, setDebounced] = useState(initial.query.trim());
  const [searchIndex, setSearchIndex] = useState(initial.searchIndex);
  const seenRef = useRef<Set<string>>(new Set(initial.seenIds));
  const lastDebouncedRef = useRef(debounced);
  const scrollRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);

  const backToTop = () => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };

  /** 搜索 / 回看：把某道题装进卡片；不是随机抽题，所以不计入抽题数 */
  const displayQuestion = useCallback((q: PracticeQuestion) => {
    setCurrent(q);
    setAnswerText('');
    setShowAnswer(false);
    setRevealed(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 180);
    return () => clearTimeout(t);
  }, [query]);

  const results = useMemo(() => {
    const s = debounced.toLowerCase();
    if (!s) return [];
    return SEARCH_INDEX.filter(x => x.hay.includes(s)).map(x => x.q);
  }, [debounced]);

  const searchActive = results.length > 0;

  // 关键词变化后自动落在第 1 条结果，随后用左右按钮在结果集里遍历。
  // 初次挂载（从缓存恢复搜索词与当前题目）刻意不跳转，否则恢复的题目会被第 1 条结果顶掉。
  useEffect(() => {
    if (lastDebouncedRef.current === debounced) return;
    lastDebouncedRef.current = debounced;
    setSearchIndex(0);
    if (results.length) displayQuestion(results[0]);
  }, [debounced, results, displayQuestion]);

  // 题库重新生成后缓存里的结果位次可能越界，钳回合法范围
  useEffect(() => {
    if (results.length && searchIndex >= results.length) setSearchIndex(results.length - 1);
  }, [results.length, searchIndex]);

  /* 状态一变就落盘。难度 / 练习章节 / 当前抽中题目是要求缓存的三项；
   * 作答草稿、答案展开、盲测揭示、自评、最近抽过与搜索词也一起保留，
   * 这样切走再回来看到的就是离开前的那一屏。 */
  useEffect(() => {
    writeSnapshot({
      tierFilter,
      chapterFilter,
      currentId: current?.id ?? null,
      answerText,
      showAnswer,
      revealed,
      drawCount,
      records,
      recentIds: recent.map(q => q.id),
      favoriteIds,
      seenIds: Array.from(seenRef.current),
      query,
      searchIndex,
    });
  }, [tierFilter, chapterFilter, current, answerText, showAnswer, revealed, drawCount, records, recent, favoriteIds, query, searchIndex]);

  const stepSearch = (delta: number) => {
    if (!results.length) return;
    const next = (searchIndex + delta + results.length) % results.length;
    setSearchIndex(next);
    displayQuestion(results[next]);
  };

  const clearSearch = () => {
    setQuery('');
    setDebounced('');
    setSearchIndex(0);
  };

  // 展开答案后把答案区滚进视野（只做最小幅度滚动，题干仍尽量留在屏内）
  useEffect(() => {
    if (showAnswer && answerRef.current) {
      answerRef.current.scrollIntoView({ block: 'nearest' });
    }
  }, [showAnswer]);

  // 说明弹窗：Esc 关闭（与搜索框的 Esc 互不影响，说明打开时优先关弹窗）
  useEffect(() => {
    if (!showHelp) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowHelp(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showHelp]);

  // 难度签上的题数跟随当前章节范围：选了前 4 章时「困难」应显示 0
  const scopedQuestions = useMemo(
    () => chapterFilter === 'random'
      ? PRACTICE_QUESTIONS
      : PRACTICE_QUESTIONS.filter(q => chapterFilter.includes(q.chapter)),
    [chapterFilter]
  );

  // 当前题池：两个筛选条件各自「随机 = 不过滤」
  const pool = useMemo(
    () =>
      PRACTICE_QUESTIONS.filter(
        q =>
          (tierFilter === 'random' || q.tier === tierFilter) &&
          (chapterFilter === 'random' || chapterFilter.includes(q.chapter))
      ),
    [tierFilter, chapterFilter]
  );

  const draw = useCallback(
    (nextPool: PracticeQuestion[], excludeId?: string) => {
      if (!nextPool.length) return;
      // 一轮内尽量不重复；抽完一轮后自动开启新一轮
      let candidates = nextPool.filter(q => !seenRef.current.has(q.id));
      if (!candidates.length) {
        seenRef.current = new Set();
        candidates = nextPool;
      }
      const notSame = candidates.filter(q => q.id !== excludeId);
      if (notSame.length) candidates = notSame;
      const picked = candidates[Math.floor(Math.random() * candidates.length)];
      seenRef.current.add(picked.id);
      setCurrent(picked);
      setAnswerText('');
      setShowAnswer(false);
      setRevealed(false);
      setDrawCount(n => n + 1);
      setRecent(list => [picked, ...list.filter(q => q.id !== picked.id)].slice(0, 12));
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
    },
    []
  );

  const changeFilter = (nextTier: TierFilter, nextChapter: ChapterFilter) => {
    setTierFilter(nextTier);
    setChapterFilter(nextChapter);
    const nextPool = PRACTICE_QUESTIONS.filter(
      q =>
        (nextTier === 'random' || q.tier === nextTier) &&
        (nextChapter === 'random' || nextChapter.includes(q.chapter))
    );
    // 搜索模式下筛选只影响之后的随机抽题，不打断当前结果集
    if (results.length) return;
    if (!nextPool.length) {
      seenRef.current = new Set();
      // 例如「困难 + 第 1–4 章」这种空组合：清掉上一题，避免卡片停留在不属于当前筛选的题目上
      setCurrent(null);
      setAnswerText('');
      setShowAnswer(false);
      setRevealed(false);
      return;
    }
    /* 多选章节时逐章勾选很常见：当前题仍在新题池里就先留着，
     * 免得每点一章题目和作答草稿都被换掉；单选章节、切回「随机」或切难度仍立刻出新题。 */
    const keepCurrent = Array.isArray(nextChapter) && nextChapter.length > 1 &&
      nextTier === tierFilter && !!current && nextPool.some(q => q.id === current.id);
    if (keepCurrent) return;
    seenRef.current = new Set();
    draw(nextPool, current?.id);
  };

  /** 章节签：点一次加入题池，再点一次移出；移空或选满 15 章回到「随机 · 全部」 */
  const toggleChapter = (id: number) => {
    const next = chapterFilter === 'random'
      ? [id]
      : chapterFilter.includes(id)
        ? chapterFilter.filter(ch => ch !== id)
        : [...chapterFilter, id].sort((a, b) => a - b);
    if (!next.length || next.length === PRACTICE_CHAPTERS.length) {
      changeFilter(tierFilter, 'random');
      return;
    }
    changeFilter(tierFilter, next);
  };

  const rate = (verdict: Verdict) => {
    if (!current) return;
    setRecords(prev => ({ ...prev, [current.id]: verdict }));
  };

  /* 收藏：与「最近抽过」完全独立，抽题轮换到 12 题上限也不会把它挤掉 */
  const favoriteQuestions = useMemo(
    () => favoriteIds.map(id => QUESTION_BY_ID.get(id)).filter((q): q is PracticeQuestion => Boolean(q)),
    [favoriteIds]
  );
  const isFavorite = (id: string) => favoriteIds.includes(id);
  const toggleFavorite = (id: string) => {
    setFavoriteIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [id, ...prev]));
  };

  const ratedRight = Object.values(records).filter(v => v === 'right').length;
  const ratedWrong = Object.values(records).filter(v => v === 'wrong').length;
  const ratedTotal = ratedRight + ratedWrong;
  const accuracy = ratedTotal ? Math.round((ratedRight / ratedTotal) * 100) : 0;
  const currentVerdict = current ? records[current.id] ?? null : null;
  // 只有「章节 = 随机」时才盲测：明确选了具体章节（含多选）时，范围是自己定的，无需遮
  const maskable = chapterFilter === 'random';
  const masked = maskable && !revealed;
  const chapterLabel = chapterFilter === 'random'
    ? '全部 15 章'
    : chapterFilter.length === 1
      ? PRACTICE_CHAPTERS.find(c => c.id === chapterFilter[0])?.full ?? `第 ${chapterFilter[0]} 章`
      : `已选 ${chapterFilter.length} 章：${chapterFilter.map(id => `第${id}章`).join('、')}`;
  const scopeLabel = `${chapterLabel} · ${
    tierFilter === 'random' ? '全部难度' : TIER_META[tierFilter].label
  }`;
  // 前 4 章不设困难：多选时只有全部落在前 4 章，才需要给这个解释
  const onlyBasicChapters = chapterFilter !== 'random' &&
    chapterFilter.every(id => id <= BASIC_CHAPTER_COUNT);
  // 空题池的三种成因：搜索未命中 / 「困难 + 前 4 章」/ 其他组合
  const emptyReason: 'search' | 'noHard' | 'other' = !pool.length
    ? (query.trim() || debounced) && !searchActive
      ? 'search'
      : tierFilter === 'hard' && onlyBasicChapters
        ? 'noHard'
        : 'other'
    : 'other';
  // 右栏结果列表只显示当前结果附近的一小段，避免一次渲染上百个条目
  const SEARCH_WINDOW = 7;
  const winStart = Math.max(
    0,
    Math.min(searchIndex - Math.floor(SEARCH_WINDOW / 2), Math.max(0, results.length - SEARCH_WINDOW))
  );
  const visibleResults = results.slice(winStart, winStart + SEARCH_WINDOW);

  const shell = isDark
    ? 'border-[#262b38] bg-[#10131a] text-zinc-100'
    : 'border-slate-200 bg-white text-slate-800';
  const soft = isDark ? 'text-zinc-400' : 'text-slate-500';
  const headerBar = isDark
    ? 'border-[#21242c] bg-[#0e1014]'
    : 'border-slate-200 bg-white shadow-xs';
  const chipIdle = isDark
    ? 'border-[#2b313f] bg-[#141821] text-zinc-400 hover:border-sky-500/60 hover:text-zinc-100'
    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-400 hover:text-slate-900';
  const chipOn = isDark
    ? 'border-sky-500 bg-sky-500/15 text-sky-300'
    : 'border-sky-600 bg-sky-50 text-sky-700';
  const searchNavBtn = isDark
    ? 'border-[#2b313f] bg-[#141821] text-zinc-200 hover:border-sky-500/60'
    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-400';

  return (
    <div className={`practice-view flex h-full w-full flex-col overflow-hidden ${isDark ? 'bg-[#0a0b0e]' : 'bg-[#f8fafc]'}`}>
      {/* ============ 顶部过滤栏（对应「附录数值表」的 c369 区域） ============ */}
      <div className={`shrink-0 border-b px-6 py-4 ${headerBar}`}>
        {/* 第一行：标题 / 副标题。抽题与翻页入口统一放在卡片里，避免顶栏重复操作 */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-lg font-bold tracking-tight">章末练习 · 随机抽题</h1>
            <p className={`mt-1 text-xs ${soft}`}>
              《行为科学统计精要（第 8 版）》15 章共 {PRACTICE_QUESTIONS.length} 道练习题 ·
              前 4 章对半分、第 5–15 章按题序三分位（困难仅后 11 章） ·
              答案取自书末附录 C 与按数据核算的补全答案
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowHelp(true)}
            title="练习说明：难度分级 / 章节多选 / 盲测 / 搜索 / 缓存"
            aria-label="练习说明"
            data-practice-help
            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
              isDark
                ? 'border-[#2b313f] text-zinc-400 hover:border-sky-500/60 hover:text-zinc-100'
                : 'border-slate-200 text-slate-500 hover:border-sky-400 hover:text-slate-800'
            }`}
          >
            <Info className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 第二行：难度 sheet 签（沿用附录数值表 c416 子表签的激活样式） */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className={`text-[11px] font-medium opacity-70 ${soft}`}>难度</span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {(['random', 'easy', 'medium', 'hard'] as TierFilter[]).map(key => {
              const on = tierFilter === key;
              const count = key === 'random'
                ? scopedQuestions.length
                : scopedQuestions.filter(q => q.tier === key).length;
              const noHardHere = key === 'hard' && onlyBasicChapters;
              return (
                <button
                  key={key}
                  type="button"
                  data-tier={key}
                  data-count={count}
                  title={noHardHere
                    ? '前 4 章不设困难难度；困难题只来自第 5–15 章的高三分位'
                    : TIER_META[key].hint}
                  onClick={() => changeFilter(key, chapterFilter)}
                  className={`c416 ${
                    on
                      ? isDark ? 'c417' : 'c418'
                      : isDark ? 'c419' : 'c420'
                  }`}
                >
                  <span>{TIER_META[key].label}</span>
                  <span className={`font-mono text-[10px] ${count === 0 ? 'text-rose-500 opacity-100' : 'opacity-60'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
          {/* 紧贴难度签容器右侧：全库搜题（不受当前难度 / 章节筛选限制）。
              刻意不用 ml-auto 推到行尾，避免视线在难度签与页面最右端之间来回跳；
              ml-5 是难度签与搜索框之间的额外留白。 */}
          <div className="ml-5 flex shrink-0 items-center gap-2">
            <div className={`relative flex w-[240px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 transition-colors focus-within:border-sky-500 ${
              isDark ? 'border-[#2b313f] bg-[#141821]' : 'border-slate-200 bg-white'
            }`}>
              <Search className={`h-3.5 w-3.5 shrink-0 ${soft}`} />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') { e.preventDefault(); stepSearch(1); }
                  else if (e.key === 'Escape') clearSearch();
                }}
                placeholder="搜索题干 / 答案 / 题号…"
                aria-label="搜索题目"
                data-practice-search
                className={`w-full min-w-0 bg-transparent text-[12px] outline-none placeholder:opacity-60 ${
                  isDark ? 'text-zinc-100' : 'text-slate-800'
                }`}
              />
              {query && (
                <button
                  type="button"
                  onClick={clearSearch}
                  title="清除搜索（Esc）"
                  aria-label="清除搜索"
                  className={`shrink-0 rounded p-0.5 ${isDark ? 'text-zinc-500 hover:text-zinc-100' : 'text-slate-400 hover:text-slate-700'}`}
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 第三行：章节筛选，随机 + 15 个章节名逐次列出；章节签可多选合并成同一题池 */}
        <div className="mt-2.5 flex items-start gap-3">
          <div className="mt-1 flex shrink-0 flex-col gap-0.5">
            <span className={`text-[11px] font-medium opacity-70 ${soft}`}>练习章节</span>
            <span className={`text-[10px] ${soft} opacity-70`}>可多选</span>
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => changeFilter(tierFilter, 'random')}
              className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                chapterFilter === 'random' ? chipOn : chipIdle
              }`}
            >
              随机 · 全部
            </button>
            {PRACTICE_CHAPTERS.map(ch => {
              const on = chapterFilter !== 'random' && chapterFilter.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  data-chapter={ch.id}
                  aria-pressed={on}
                  title={`${ch.id <= BASIC_CHAPTER_COUNT
                    ? `${ch.full}（${ch.count} 题：简单 ${ch.easy} / 中等 ${ch.medium} · 本章不设困难）`
                    : `${ch.full}（${ch.count} 题：简单 ${ch.easy} / 中等 ${ch.medium} / 困难 ${ch.hard}）`}；点击${on ? '移出' : '加入'}当前题池`}
                  onClick={() => toggleChapter(ch.id)}
                  className={`rounded-md border px-2 py-1 text-[11px] transition-colors ${on ? chipOn : chipIdle}`}
                >
                  <span className="font-mono opacity-70">{ch.id}</span> {ch.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ============ 主内容滚动区（对应「附录数值表」的 table-scroll 区） ============ */}
      <div ref={scrollRef} className="table-scroll min-h-0 flex-1 overflow-auto px-6 py-5">
        <div className="mx-auto flex max-w-[1400px] items-start gap-5">
          {/* 题目卡片 */}
          <div className="min-w-0 flex-1">
            {/* 搜索结果导航：命中后用左右按钮在结果集里逐题测试（循环） */}
            {(query.trim() || debounced) && (
              <div className={`mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2.5 ${shell}`} data-search-bar>
                <div className="flex min-w-0 items-center gap-2 text-[12px]">
                  <Search className="h-3.5 w-3.5 shrink-0 text-sky-500" />
                  {results.length ? (
                    <span className="truncate">
                      搜索「<b className="font-semibold">{debounced}</b>」· 命中{' '}
                      <b className="font-mono text-sky-500">{results.length}</b> 题
                      <span className={`ml-1 ${soft}`}>（全库 15 章，不受筛选限制）</span>
                    </span>
                  ) : (
                    <span className={`truncate ${soft}`}>
                      {query.trim() !== debounced
                        ? '搜索中…'
                        : <>未找到包含「<b className="font-semibold">{debounced}</b>」的题目，换个更短的关键词试试</>}
                    </span>
                  )}
                </div>
                {results.length > 0 && (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => stepSearch(-1)}
                      title="上一道搜索结果（到头后循环）"
                      aria-label="上一道搜索结果"
                      data-search-prev
                      className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${searchNavBtn}`}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" /> 上一题
                    </button>
                    <span className={`min-w-[58px] text-center font-mono text-[11px] ${soft}`} data-search-pos>
                      {searchIndex + 1} / {results.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepSearch(1)}
                      title="下一道搜索结果（输入框回车同效）"
                      aria-label="下一道搜索结果"
                      data-search-next
                      className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${searchNavBtn}`}
                    >
                      下一题 <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
            {!current ? (
              <div className={`rounded-xl border px-8 py-16 text-center ${shell}`}>
                <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${
                  isDark ? 'bg-sky-500/10 text-sky-300' : 'bg-sky-50 text-sky-600'
                }`}>
                  <Sparkles className="h-7 w-7" />
                </div>
                {pool.length ? (
                  <>
                    <h2 className="text-base font-semibold">从 {pool.length} 道题里抽一道开始练</h2>
                    <p className={`mx-auto mt-2 max-w-lg text-xs leading-relaxed ${soft}`}>
                      先选难度与章节，再抽题；题干中的公式与插图会一并显示在卡片上。
                      写完后展开参考答案自评；难度、章节与当前题目会自动保存在本地，切换 Sheet 或下次打开仍从这里继续。
                      章节保持「随机」时默认开启盲测，先遮住题号与章名。
                    </p>
                    <button
                      type="button"
                      onClick={() => draw(pool)}
                      className="mt-6 inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700"
                    >
                      <Shuffle className="h-4 w-4" /> 抽一题
                    </button>
                  </>
                ) : (
                  <>
                    <h2 className="text-base font-semibold">当前筛选没有可练的题目</h2>
                    <p className={`mx-auto mt-2 max-w-lg text-xs leading-relaxed ${soft}`}>
                      {emptyReason === 'search'
                        ? '搜索没有命中题目，换个更短的关键词，或清除搜索后回到随机抽题。'
                        : emptyReason === 'noHard'
                          ? <>选中的章节都属于前 4 章基础内容：这 4 章只对半分「简单 / 中等」，<b className="font-semibold">不设困难难度</b>。困难题只取自第 5–15 章各自的高三分位，请改选难度或换到后面的章节。</>
                          : '请调整难度或练习章节的组合，让题池里至少有一道题。'}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                      {emptyReason === 'search' ? (
                        <button
                          type="button"
                          onClick={clearSearch}
                          className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700"
                        >
                          <X className="h-4 w-4" /> 清除搜索
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => changeFilter('medium', chapterFilter)}
                            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700"
                          >
                            <Shuffle className="h-4 w-4" /> 改练「中等」
                          </button>
                          <button
                            type="button"
                            onClick={() => changeFilter(tierFilter, 'random')}
                            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                              isDark ? 'border-[#2b313f] text-zinc-200 hover:border-sky-500/60' : 'border-slate-200 text-slate-700 hover:border-sky-400'
                            }`}
                          >
                            切到全部章节
                          </button>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <article className={`overflow-hidden rounded-xl border shadow-sm ${shell}`}>
                {/* 卡片头：章节 / 题号 / 难度 / 题型 */}
                <div className={`flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 ${
                  isDark ? 'border-[#262b38] bg-[#141821]' : 'border-slate-200 bg-slate-50/80'
                }`}>
                  <div className="flex min-w-0 items-center gap-2.5">
                    {maskable && (
                      <button
                        type="button"
                        onClick={() => setRevealed(v => !v)}
                        title={masked ? '点击显示题号与章节（恢复全貌）' : '点击隐藏题号与章节（回到盲测）'}
                        aria-label={masked ? '显示题号与章节' : '隐藏题号与章节'}
                        data-mask-toggle="chapter"
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          masked
                            ? isDark
                              ? 'border-sky-500/40 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20'
                              : 'border-sky-300 bg-sky-50 text-sky-600 hover:bg-sky-100'
                            : isDark
                            ? 'border-[#2b313f] text-zinc-400 hover:text-zinc-100'
                            : 'border-slate-200 text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {masked ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    )}
                    {masked ? (
                      <span className={`truncate text-xs ${soft}`}>章节盲测中 · 题号与章名已隐藏</span>
                    ) : (
                      <>
                        <span className={`font-mono text-xl font-bold ${isDark ? 'text-sky-300' : 'text-sky-700'}`}>
                          {current.id}
                        </span>
                        <span className={`truncate text-xs ${soft}`}>
                          第{current.chapter}章 {current.chapterName} · 章内第 {current.rank}/{current.chapterTotal} 题
                        </span>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleFavorite(current.id)}
                      title={isFavorite(current.id) ? '取消收藏本题' : '收藏本题（常驻在右侧「我的收藏」）'}
                      aria-label={isFavorite(current.id) ? '取消收藏' : '收藏'}
                      aria-pressed={isFavorite(current.id)}
                      data-favorite-toggle
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isFavorite(current.id)
                          ? isDark
                            ? 'border-amber-500/50 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                            : 'border-amber-300 bg-amber-50 text-amber-600 hover:bg-amber-100'
                          : isDark
                          ? 'border-[#2b313f] text-zinc-400 hover:text-amber-300'
                          : 'border-slate-200 text-slate-500 hover:text-amber-600'
                      }`}
                    >
                      <Star className="h-4 w-4" fill={isFavorite(current.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`rounded-md border px-2 py-0.5 text-[10.5px] font-medium ${
                      isDark ? TIER_BADGE[current.tier].dark : TIER_BADGE[current.tier].light
                    }`}>
                      {TIER_BADGE[current.tier].label}
                    </span>
                    <span className={`rounded-md border px-2 py-0.5 text-[10.5px] font-medium ${
                      isDark
                        ? 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300'
                        : 'border-indigo-200 bg-indigo-50 text-indigo-700'
                    }`}>
                      <Layers className="mr-1 inline h-3 w-3 align-[-2px]" />
                      {current.type}
                    </span>
                    {current.hasImage && (
                      <span className={`rounded-md border px-2 py-0.5 text-[10.5px] ${
                        isDark ? 'border-[#2b313f] text-zinc-400' : 'border-slate-200 text-slate-500'
                      }`}>
                        <ImageIcon className="mr-1 inline h-3 w-3 align-[-2px]" />含插图
                      </span>
                    )}
                    {current.hasSub && (
                      <span className={`rounded-md border px-2 py-0.5 text-[10.5px] ${
                        isDark ? 'border-[#2b313f] text-zinc-400' : 'border-slate-200 text-slate-500'
                      }`}>分问作答</span>
                    )}
                  </div>
                </div>

                {/* 题干 */}
                <div className="px-5 py-5">
                  <RichBody parts={current.stem} isDark={isDark} masked={masked} onZoom={setZoomed} />
                </div>

                {/* 作答区 */}
                <div className={`border-t px-5 py-4 ${isDark ? 'border-[#262b38]' : 'border-slate-200'}`}>
                  <label className={`mb-2 block text-[11px] font-semibold uppercase tracking-wider ${soft}`}>
                    我的解答（可先写在纸上，此处仅作草稿）
                  </label>
                  <textarea
                    value={answerText}
                    onChange={e => setAnswerText(e.target.value)}
                    rows={3}
                    placeholder="写下计算过程、结论或要点…"
                    className={`w-full resize-y rounded-lg border px-3 py-2.5 text-[13px] leading-relaxed outline-none transition-colors focus:border-sky-500 ${
                      isDark
                        ? 'border-[#2b313f] bg-[#0c0f15] text-zinc-100 placeholder:text-zinc-600'
                        : 'border-slate-200 bg-white text-slate-800 placeholder:text-slate-400'
                    }`}
                  />
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAnswer(v => !v)}
                      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isDark
                          ? 'border-[#2b313f] bg-[#141821] text-zinc-200 hover:border-sky-500/60'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-400'
                      }`}
                    >
                      {showAnswer ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {showAnswer ? '收起参考答案' : '对照参考答案'}
                    </button>
                    <div className="flex items-center gap-2">
                      <span className={`text-[11px] ${soft}`}>自评：</span>
                      <button
                        type="button"
                        onClick={() => rate('right')}
                        className={`flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          currentVerdict === 'right'
                            ? `border-emerald-500 bg-emerald-500/15 ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`
                            : isDark
                            ? 'border-[#2b313f] text-zinc-300 hover:border-emerald-500/60'
                            : 'border-slate-200 text-slate-600 hover:border-emerald-400'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" /> 答对了
                      </button>
                      <button
                        type="button"
                        onClick={() => rate('wrong')}
                        className={`flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          currentVerdict === 'wrong'
                            ? `border-rose-500 bg-rose-500/15 ${isDark ? 'text-rose-300' : 'text-rose-700'}`
                            : isDark
                            ? 'border-[#2b313f] text-zinc-300 hover:border-rose-500/60'
                            : 'border-slate-200 text-slate-600 hover:border-rose-400'
                        }`}
                      >
                        <X className="h-3.5 w-3.5" /> 再练一次
                      </button>
                      <button
                        type="button"
                        onClick={() => (searchActive ? stepSearch(1) : draw(pool, current.id))}
                        title={searchActive ? '切换到下一道搜索结果' : '随机抽下一题'}
                        className="flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-700"
                      >
                        下一题 <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* 参考答案 */}
                {showAnswer && (
                  <div ref={answerRef} className={`border-t px-5 py-5 ${
                    isDark
                      ? 'border-[#262b38] bg-[#0d1620]'
                      : 'border-slate-200 bg-sky-50/40'
                  }`}>
                    <div className={`mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ${
                      isDark ? 'text-emerald-300' : 'text-emerald-700'
                    }`}>
                      <Target className="h-3.5 w-3.5" /> 参考答案
                      {current.seq % 2 === 1 && !masked && (
                        <span className={`ml-1 font-normal normal-case tracking-normal ${soft}`}>
                          （奇数题 · 书末附录 C）
                        </span>
                      )}
                    </div>
                    {current.hasAnswer ? (
                      <RichBody parts={current.answer} isDark={isDark} masked={masked} onZoom={setZoomed} />
                    ) : (
                      <p className={`text-xs ${soft}`}>本题原书未提供参考答案。</p>
                    )}
                  </div>
                )}
              </article>
            )}

          </div>

          {/* 右栏：本次练习记录（对应附录数值表的右侧搜索 / 图表辅助栏） */}
          <aside className="hidden w-[248px] shrink-0 lg:block">
            {/* 右侧区域：搜索结果列表，点击可跳到任意一条；盲测时同样打码出处 */}
            {results.length > 0 && (
              <div className={`mb-4 rounded-xl border p-4 ${shell}`} data-search-results>
                <h2 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold">
                  <Search className="h-3.5 w-3.5 text-sky-500" /> 搜索结果
                  <span className={`ml-auto font-mono text-[10px] font-normal ${soft}`}>
                    {searchIndex + 1}/{results.length}
                  </span>
                  {masked && <EyeOff className="h-3 w-3 shrink-0 text-sky-500" />}
                </h2>
                <div className="max-h-[380px] space-y-1 overflow-y-auto pr-0.5">
                  {visibleResults.map((q, k) => {
                    const i = winStart + k;
                    const on = i === searchIndex;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => { setSearchIndex(i); displayQuestion(q); }}
                        title={`跳到第 ${i + 1} 条搜索结果`}
                        className={`flex w-full flex-col items-start gap-0.5 rounded-md px-2 py-1.5 text-left text-[11px] transition-colors ${
                          on
                            ? isDark ? 'bg-sky-500/10 text-sky-300' : 'bg-sky-50 text-sky-700'
                            : isDark ? 'text-zinc-400 hover:bg-[#1a1d26]' : 'text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        <span className="w-full truncate">
                          {masked ? (
                            <><span className="font-mono font-semibold tracking-widest">••••</span> · {q.type}</>
                          ) : (
                            <><span className="font-mono font-semibold">{q.id}</span> · 第{q.chapter}章 {q.chapterName}</>
                          )}
                        </span>
                        <span className={`w-full truncate text-[10px] ${soft}`}>
                          {safeExcerpt(q.id, masked)}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {results.length > SEARCH_WINDOW && (
                  <p className={`mt-2 text-[10px] leading-relaxed ${soft}`}>
                    只列出当前附近 {visibleResults.length} 条，用结果条上的左右按钮可遍历全部 {results.length} 题。
                  </p>
                )}
              </div>
            )}

            <div className={`rounded-xl border p-4 ${shell}`}>
              <h2 className="mb-3 flex items-center gap-1.5 text-xs font-bold">
                <Target className="h-3.5 w-3.5 text-sky-500" /> 本次练习
                <span
                  className={`ml-auto flex items-center gap-1 text-[10px] font-normal ${soft}`}
                  title="难度、练习章节与当前题目已自动保存到本机，切换页面或下次打开仍会保留"
                  data-practice-persist
                >
                  <Check className="h-3 w-3" /> 已自动保存
                </span>
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <StatBox label="已抽题" value={drawCount} isDark={isDark} />
                <StatBox label="已自评" value={ratedTotal} isDark={isDark} />
                <StatBox label="答对" value={ratedRight} isDark={isDark} />
                <StatBox label="正确率" value={`${accuracy}%`} isDark={isDark} />
              </div>
              <div className={`mt-3 rounded-lg border px-3 py-2 text-[11px] leading-relaxed ${
                isDark ? 'border-[#262b38] text-zinc-400' : 'border-slate-200 text-slate-500'
              }`}>
                <div className="font-semibold">当前范围</div>
                <div className="mt-0.5">{scopeLabel}</div>
                <div className="mt-0.5 font-mono">题池 {pool.length} 题</div>
                <div className="mt-1 opacity-80">{TIER_META[tierFilter].hint}</div>
              </div>
              <button
                type="button"
                title="清空记录与当前题目；难度和练习章节设置保留"
                onClick={() => {
                  setRecords({});
                  setDrawCount(0);
                  setRecent([]);
                  clearSearch();
                  seenRef.current = new Set();
                  setCurrent(null);
                  setAnswerText('');
                  setShowAnswer(false);
                  setRevealed(false);
                  backToTop();
                }}
                className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border py-1.5 text-[11px] transition-colors ${
                  isDark
                    ? 'border-[#2b313f] text-zinc-400 hover:text-zinc-100'
                    : 'border-slate-200 text-slate-500 hover:text-slate-800'
                }`}
              >
                <RotateCcw className="h-3 w-3" /> 清空练习记录
              </button>
            </div>

            {recent.length > 0 && (
              <div className={`mt-4 rounded-xl border p-4 ${shell}`}>
                <h2 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold">
                  <BookOpen className="h-3.5 w-3.5 text-sky-500" /> 最近抽过
                  {masked && (
                    <span className={`ml-auto flex items-center gap-1 text-[10px] font-normal ${soft}`}>
                      <EyeOff className="h-3 w-3" /> 盲测 · 已隐藏
                    </span>
                  )}
                </h2>
                <div className="space-y-1">
                  {recent.map(q => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setCurrent(q);
                        setAnswerText('');
                        setShowAnswer(false);
                        setRevealed(false);
                        backToTop();
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-[11px] transition-colors ${
                        current?.id === q.id
                          ? isDark ? 'bg-sky-500/10 text-sky-300' : 'bg-sky-50 text-sky-700'
                          : isDark ? 'text-zinc-400 hover:bg-[#1a1d26]' : 'text-slate-500 hover:bg-slate-50'
                      }`}
                      title="回看这道题（不计入抽题数）"
                    >
                      <span className="truncate">
                        {masked ? (
                          <>
                            <span className="font-mono font-semibold tracking-widest">••••</span> · {q.type}
                          </>
                        ) : (
                          <>
                            <span className="font-mono font-semibold">{q.id}</span> · 第{q.chapter}章 {q.chapterName}
                          </>
                        )}
                      </span>
                      {records[q.id] === 'right' ? (
                        <Check className="h-3 w-3 shrink-0 text-emerald-500" />
                      ) : records[q.id] === 'wrong' ? (
                        <X className="h-3 w-3 shrink-0 text-rose-500" />
                      ) : (
                        <ChevronRight className="h-3 w-3 shrink-0 opacity-40" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 我的收藏：固定在「最近抽过」下方，不受 12 条轮换上限影响 */}
            {favoriteQuestions.length > 0 && (
              <div className={`mt-4 rounded-xl border p-4 ${shell}`} data-favorites>
                <h2 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold">
                  <Star className="h-3.5 w-3.5 text-amber-500" fill="currentColor" /> 我的收藏
                  <span className={`ml-auto font-mono text-[10px] font-normal ${soft}`}>
                    {favoriteQuestions.length} 题
                  </span>
                </h2>
                <div className="space-y-1">
                  {favoriteQuestions.map(q => (
                    <div
                      key={q.id}
                      className={`flex w-full items-center gap-1 rounded-md pr-1 transition-colors ${
                        current?.id === q.id
                          ? isDark ? 'bg-amber-500/10 text-amber-200' : 'bg-amber-50 text-amber-800'
                          : isDark ? 'text-zinc-400 hover:bg-[#1a1d26]' : 'text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => displayQuestion(q)}
                        className="min-w-0 flex-1 px-2 py-1.5 text-left text-[11px]"
                        title="回看这道题（不计入抽题数）"
                      >
                        <span className="block truncate">
                          {masked ? (
                            <>
                              <span className="font-mono font-semibold tracking-widest">••••</span> · {q.type}
                            </>
                          ) : (
                            <>
                              <span className="font-mono font-semibold">{q.id}</span> · 第{q.chapter}章 {q.chapterName}
                            </>
                          )}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(q.id)}
                        title="取消收藏"
                        aria-label="取消收藏"
                        className={`shrink-0 rounded p-1 transition-colors ${
                          isDark ? 'text-amber-400 hover:text-rose-400' : 'text-amber-500 hover:text-rose-500'
                        }`}
                      >
                        <Star className="h-3 w-3" fill="currentColor" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* 练习说明弹窗：正文底部不再常驻长段说明，统一收进右上角 info */}
      {showHelp && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowHelp(false)}
          role="presentation"
          data-practice-help-modal
        >
          <div
            className={`max-h-[82vh] w-full max-w-xl overflow-y-auto rounded-2xl border p-5 shadow-2xl ${shell}`}
            onClick={e => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="练习说明"
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <h2 className="text-sm font-bold">练习说明</h2>
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                aria-label="关闭说明"
                className={`-mr-1 -mt-1 rounded-md p-1 transition-colors ${
                  isDark ? 'text-zinc-400 hover:bg-white/10 hover:text-zinc-100' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className={`space-y-3 text-[11px] leading-relaxed ${soft}`}>
              {[
                {
                  title: '难度分级',
                  body: <>第 1–4 章为基础内容，按章内题序对半分：前半「简单」、后半「中等」，<b className="font-semibold">不设困难</b>；第 5–15 章按三分位切分，前 / 中 / 后 1/3 依次为「简单 / 中等 / 困难」，困难题只来自这些章节的高三分位。</>,
                },
                {
                  title: '筛选与抽题',
                  body: <>难度与练习章节可组合筛选。章节签<b className="font-semibold">支持多选</b>：点一次加入题池、再点一次移出，选中章节的题目会合并进同一题池；选满 15 章或全部取消会自动回到「随机 · 全部」。「随机」表示该条件不限制。切换筛选会重开一轮抽题并尽量不重复已抽过的题目。</>,
                },
                {
                  title: '全库搜题',
                  body: <>难度签右侧的搜索框在全部 {PRACTICE_QUESTIONS.length} 题中按题干 / 答案 / 题号定位，不受难度与章节筛选限制；命中后用结果条左右按钮逐题测试（输入框回车 = 下一题，Esc = 清除），清空关键词即回到随机抽题。</>,
                },
                {
                  title: '章节盲测',
                  body: <>章节为「随机 · 全部」时默认盲测：题号、章名、章内位次、插图文件编号与「最近抽过」列表都会隐藏；点卡片头的闭眼图标可恢复全貌，每抽一道新题会自动重新隐藏。选定具体章节（含多选）后不再遮挡。</>,
                },
                {
                  title: '进度缓存',
                  body: <>难度、练习章节与当前抽中题目（连同作答草稿、自评记录、答案展开状态与搜索词）会自动保存在本机，切换其它 Sheet 再切回、或下次打开页面都会接着上次的进度。「清空练习记录」只清题目与记录，筛选设置保留。</>,
                },
                {
                  title: '插图',
                  body: <>点击卡片中的插图可放大查看，点遮罩、关闭按钮或按 Esc 返回。</>,
                },
              ].map(section => (
                <section key={section.title}>
                  <h3 className={`mb-0.5 text-xs font-semibold ${isDark ? 'text-zinc-200' : 'text-slate-700'}`}>
                    {section.title}
                  </h3>
                  <p>{section.body}</p>
                </section>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 插图放大遮罩 */}
      {zoomed && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-6"
          onClick={() => setZoomed(null)}
          role="presentation"
        >
          <img
            src={zoomed}
            alt="练习题插图放大"
            className="max-h-full max-w-full rounded-lg bg-white object-contain shadow-2xl"
          />
          <button
            type="button"
            onClick={() => setZoomed(null)}
            className="absolute right-5 top-5 rounded-lg bg-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/20"
          >
            关闭
          </button>
        </div>
      )}
    </div>
  );
};
