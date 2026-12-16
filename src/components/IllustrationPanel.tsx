import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ImagePlus, ImageOff, FolderOpen, Link2, Trash2, Loader2, X, ZoomIn, Moon, Sun, CircleDashed, Crop, RotateCcw, Check } from 'lucide-react';

export interface IllustrationItem {
  id: string;
  name: string;
  path: string;
  src: string;
  kind: 'link' | 'file';
  // 自动识别的底色倾向：light 表示大面积浅色底，深色模式下需反色显示
  tone?: 'light' | 'dark';
}

interface IllustrationPanelProps {
  nodeId: string;
  isDark: boolean;
}

const LEGACY_PREFIX = 'stats_illus_v1_';
export const ILLUS_UPDATED_EVENT = 'stats-illus-updated';
const MAX_DIM = 1600;
const MAX_FILES = 30;
const IMAGE_EXT = /\.(png|jpe?g|gif|webp|bmp|svg)$/i;

export interface IllustrationCover {
  src: string;
  tone?: 'light' | 'dark';
}

export interface StoredEntry {
  images: IllustrationItem[];
  activeId: string | null;
  // 卡片角标用的缩小缩略图，避免画布解码整张大图
  cover?: IllustrationCover;
}

const DB_NAME = 'stats_illus_db';
const DB_STORE = 'illustrations';
const DB_VERSION = 1;
const MIGRATED_FLAG = 'stats_illus_idb_migrated';

const uid = () => Math.random().toString(36).slice(2, 10);

// 底色判断结果按图片源缓存，避免重复解码同一张图
const toneCache = new Map<string, 'light' | 'dark'>();

let dbPromise: Promise<IDBDatabase> | null = null;
const openDb = () => {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return dbPromise;
};

const idbGet = async (key: string): Promise<StoredEntry | null> => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction(DB_STORE, 'readonly').objectStore(DB_STORE).get(key);
    request.onsuccess = () => resolve((request.result as StoredEntry) || null);
    request.onerror = () => reject(request.error);
  });
};

const idbPut = async (key: string, value: StoredEntry) => {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const request = db.transaction(DB_STORE, 'readwrite').objectStore(DB_STORE).put(value, key);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

const idbKeys = async (): Promise<string[]> => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction(DB_STORE, 'readonly').objectStore(DB_STORE).getAllKeys();
    request.onsuccess = () => resolve((request.result as string[]) || []);
    request.onerror = () => reject(request.error);
  });
};

const normalize = (value: unknown): StoredEntry => {
  const parsed = (value || {}) as { images?: IllustrationItem[]; activeId?: string | null; cover?: IllustrationCover };
  const images = Array.isArray(parsed.images)
    ? parsed.images.filter(item => item && typeof item.src === 'string' && item.src)
    : [];
  const activeId = images.some(item => item.id === parsed.activeId)
    ? (parsed.activeId as string)
    : images[0]?.id ?? null;
  return { images, activeId, cover: parsed.cover };
};

// 一次性把旧版 localStorage 数据搬进 IndexedDB，随后清掉旧键
const migrateLegacy = async () => {
  try {
    if (localStorage.getItem(MIGRATED_FLAG)) return;
    const keys = Object.keys(localStorage).filter(key => key.startsWith(LEGACY_PREFIX));
    for (const key of keys) {
      const nodeId = key.slice(LEGACY_PREFIX.length);
      const raw = localStorage.getItem(key);
      if (raw) {
        const existing = await idbGet(nodeId);
        if (!existing) {
          try {
            await idbPut(nodeId, normalize(JSON.parse(raw)));
          } catch {
            // 单条迁移失败不阻塞其他记录
          }
        }
      }
      localStorage.removeItem(key);
    }
    localStorage.setItem(MIGRATED_FLAG, '1');
  } catch {
    // IndexedDB 不可用时退化为空数据，不阻断 UI
  }
};

const ready = migrateLegacy();

// —— 在线插图：读取 Ctrl+S / 「导出插图」写出的 data/canvas-topology.json，
// 让 GitHub Pages 等在线环境也能直接看到每张卡片已附的插图
const REMOTE_TOPOLOGY = 'data/canvas-topology.json';

interface RemoteImage {
  id?: string;
  name?: string;
  path?: string;
  kind?: string;
  tone?: 'light' | 'dark' | null;
  file?: string;
  src?: string;
}

const remoteReady: Promise<Map<string, StoredEntry>> = (async () => {
  const map = new Map<string, StoredEntry>();
  try {
    const response = await fetch(REMOTE_TOPOLOGY, { cache: 'no-cache' });
    if (!response.ok) return map;
    const payload = (await response.json()) as {
      illustrations?: Record<string, { activeId?: string | null; images?: RemoteImage[] }>;
    };
    const illustrations = payload?.illustrations;
    if (!illustrations || typeof illustrations !== 'object') return map;
    Object.entries(illustrations).forEach(([nodeId, entry]) => {
      const images = (Array.isArray(entry?.images) ? entry.images : [])
        .map(raw => {
          const src = raw?.file ? `data/${String(raw.file).replace(/^\.?\//, '')}` : raw?.src;
          if (!src) return null;
          return {
            id: String(raw.id || uid()),
            name: raw.name || 'image',
            path: raw.path || src,
            src,
            kind: raw.kind === 'link' ? 'link' : 'file',
            tone: raw.tone ?? undefined,
          } as IllustrationItem;
        })
        .filter((item): item is IllustrationItem => Boolean(item));
      if (!images.length) return;
      const activeId = images.some(item => item.id === entry?.activeId)
        ? (entry?.activeId as string)
        : images[0].id;
      map.set(nodeId, { images, activeId });
    });
  } catch {
    // file:// 打开或离线时静默跳过，仍以浏览器本地缓存的插图为准
  }
  return map;
})();

const loadIllustrations = async (nodeId: string): Promise<StoredEntry> => {
  await ready;
  try {
    const entry = await idbGet(nodeId);
    // 本地已有记录时以本地为准（包含用户主动清空的情况）
    if (entry) return normalize(entry);
  } catch {
    // 读取失败则继续尝试线上插图
  }
  const remote = (await remoteReady).get(nodeId);
  return remote ? { ...remote, images: [...remote.images] } : { images: [], activeId: null };
};

const saveIllustrations = async (nodeId: string, entry: StoredEntry) => {
  await ready;
  await idbPut(nodeId, entry);
};

// 供 Ctrl+S 导出：一次读取所有卡片的插图记录（含界面尚未加载的节点）
export const collectIllustrations = async (): Promise<Record<string, StoredEntry>> => {
  await ready;
  const result: Record<string, StoredEntry> = {};
  try {
    const keys = await idbKeys();
    for (const key of keys) {
      const entry = await idbGet(key);
      if (entry && entry.images.length) result[key] = entry;
    }
  } catch {
    // 读取失败时返回已收集的部分，保证导出不中断
  }
  return result;
};

// 画布卡片封面：只取已缓存的小缩略图，避免解码原图占用大量内存
// 旧数据（含从 localStorage 迁移的记录）没有缩略图时，在此补生成并回写
const coverFailures = new Set<string>();

export const fetchIllustrationCovers = async (): Promise<Record<string, IllustrationCover>> => {
  await ready;
  const covers: Record<string, IllustrationCover> = {};
  const localNodes = new Set<string>();
  try {
    const keys = await idbKeys();
    for (const key of keys) {
      const entry = await idbGet(key);
      if (!entry) continue;
      localNodes.add(key);
      if (entry.cover?.src) {
        covers[key] = entry.cover;
        continue;
      }
      const first = entry.images[0];
      if (!first || coverFailures.has(first.src)) continue;
      const thumb = await makeCoverThumb(first.src);
      if (!thumb) {
        coverFailures.add(first.src);
        continue;
      }
      const cover: IllustrationCover = { src: thumb.src, tone: first.tone ?? thumb.tone };
      covers[key] = cover;
      try {
        await idbPut(key, { ...entry, cover });
      } catch {
        // 回写失败时本次仍先展示内存中的缩略图
      }
    }
  } catch {
    // 读取失败时返回空封面集合
  }
  // 本地无记录的卡片（如首次访问线上站点）使用 canvas-topology.json 里的插图生成角标
  const remoteMap = await remoteReady;
  for (const [nodeId, entry] of remoteMap) {
    if (localNodes.has(nodeId) || covers[nodeId]) continue;
    const first = entry.images[0];
    if (!first || coverFailures.has(first.src)) continue;
    const thumb = await makeCoverThumb(first.src);
    if (!thumb) {
      coverFailures.add(first.src);
      continue;
    }
    covers[nodeId] = { src: thumb.src, tone: first.tone ?? thumb.tone };
  }
  return covers;
};

// 卡片角标使用的 220px 缩略图，兼顾清晰度与内存占用
const makeCoverThumb = (src: string): Promise<IllustrationCover | null> =>
  new Promise(resolve => {
    const image = new Image();
    image.onload = () => {
      try {
        const limit = 220;
        const scale = Math.min(1, limit / Math.max(image.naturalWidth, image.naturalHeight));
        const width = Math.max(1, Math.round(image.naturalWidth * scale));
        const height = Math.max(1, Math.round(image.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(null);
        ctx.drawImage(image, 0, 0, width, height);
        const isPng = src.startsWith('data:image/png');
        resolve({
          src: canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.82),
          tone: toneCache.get(src),
        });
      } catch {
        resolve(null);
      }
    };
    image.onerror = () => resolve(null);
    image.src = src;
  });

const fileToDataUrl = (file: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('read error'));
    reader.readAsDataURL(file);
  });

// 大图先等比压缩再落缓存，避免 localStorage 被撑爆
const compressImage = async (file: File): Promise<string> => {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_DIM / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no canvas context');
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();
    const isPng = /png/i.test(file.type);
    return canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.88);
  } catch {
    return fileToDataUrl(file);
  }
};

// 缩小采样估计底色：大面积浅底判为 light，深色模式下自动反色
const detectTone = (src: string): Promise<'light' | 'dark' | null> =>
  new Promise(resolve => {
    const image = new Image();
    image.onload = () => {
      try {
        const size = 48;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(null);
        ctx.drawImage(image, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        let light = 0;
        let total = 0;
        let sum = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 24) continue;
          const luma = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
          sum += luma;
          total += 1;
          if (luma > 0.82) light += 1;
        }
        if (!total) return resolve(null);
        const tone = light / total >= 0.45 || sum / total >= 0.68 ? 'light' : 'dark';
        toneCache.set(src, tone);
        resolve(tone);
      } catch {
        // 跨域或 file:// 相对路径会污染画布，取样失败则不判断
        resolve(null);
      }
    };
    image.onerror = () => resolve(null);
    image.src = src;
  });

const ToolButton: React.FC<{
  label: string;
  icon: React.ReactNode;
  isDark: boolean;
  onClick: () => void;
  danger?: boolean;
  active?: boolean;
}> = ({ label, icon, isDark, onClick, danger = false, active = false }) => {
  const tone = danger
    ? isDark
      ? 'text-rose-400 hover:bg-rose-950/50'
      : 'text-rose-500 hover:bg-rose-50'
    : active
    ? isDark
      ? 'bg-sky-500/15 text-sky-300'
      : 'bg-sky-50 text-sky-700'
    : isDark
    ? 'text-zinc-400 hover:bg-[#1c2230] hover:text-sky-300'
    : 'text-slate-500 hover:bg-white hover:text-sky-600';
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`inline-flex items-center justify-center rounded-md p-1.5 transition-colors ${tone}`}
    >
      {icon}
    </button>
  );
};

type CropRect = { x: number; y: number; w: number; h: number };
type CropHandle = 'move' | 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

const MIN_CROP = 24;
const CROP_RATIOS = [
  { label: '自由', value: 0 },
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
];

const CROP_HANDLES: { key: CropHandle; className: string }[] = [
  { key: 'nw', className: '-left-1 -top-1 cursor-nwse-resize' },
  { key: 'n', className: 'left-1/2 -top-1 -translate-x-1/2 cursor-ns-resize' },
  { key: 'ne', className: '-right-1 -top-1 cursor-nesw-resize' },
  { key: 'e', className: '-right-1 top-1/2 -translate-y-1/2 cursor-ew-resize' },
  { key: 'se', className: '-right-1 -bottom-1 cursor-nwse-resize' },
  { key: 's', className: 'left-1/2 -bottom-1 -translate-x-1/2 cursor-ns-resize' },
  { key: 'sw', className: '-left-1 -bottom-1 cursor-nesw-resize' },
  { key: 'w', className: '-left-1 top-1/2 -translate-y-1/2 cursor-ew-resize' },
];

const CropDialog: React.FC<{
  item: IllustrationItem;
  onClose: () => void;
  onApply: (src: string) => void;
}> = ({ item, onClose, onApply }) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const dragRef = useRef<{ mode: CropHandle; startX: number; startY: number; rect: CropRect } | null>(null);
  const [natural, setNatural] = useState({ w: 0, h: 0 });
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [rect, setRect] = useState<CropRect>({ x: 0, y: 0, w: 0, h: 0 });
  const [ratio, setRatio] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleLoad = () => {
    const el = imgRef.current;
    if (!el) return;
    setNatural({ w: el.naturalWidth, h: el.naturalHeight });
    const width = el.clientWidth;
    const height = el.clientHeight;
    setBox({ w: width, h: height });
    setRect({ x: 0, y: 0, w: width, h: height });
  };

  const pickRatio = (value: number) => {
    setRatio(value);
    if (!box.w || !box.h) return;
    if (!value) {
      setRect({ x: 0, y: 0, w: box.w, h: box.h });
      return;
    }
    let w = box.w;
    let h = w / value;
    if (h > box.h) {
      h = box.h;
      w = h * value;
    }
    setRect({ x: (box.w - w) / 2, y: (box.h - h) / 2, w, h });
  };

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      const start = drag.rect;
      let next: CropRect = { ...start };

      if (drag.mode === 'move') {
        next = {
          ...start,
          x: Math.max(0, Math.min(start.x + dx, box.w - start.w)),
          y: Math.max(0, Math.min(start.y + dy, box.h - start.h)),
        };
      } else {
        let left = start.x;
        let top = start.y;
        let right = start.x + start.w;
        let bottom = start.y + start.h;
        if (drag.mode.includes('w')) left = Math.max(0, Math.min(start.x + dx, right - MIN_CROP));
        if (drag.mode.includes('e')) right = Math.min(box.w, Math.max(start.x + start.w + dx, left + MIN_CROP));
        if (drag.mode.includes('n')) top = Math.max(0, Math.min(start.y + dy, bottom - MIN_CROP));
        if (drag.mode.includes('s')) bottom = Math.min(box.h, Math.max(start.y + start.h + dy, top + MIN_CROP));
        next = { x: left, y: top, w: right - left, h: bottom - top };

        if (ratio > 0) {
          const anchorX = drag.mode.includes('w') ? left + next.w : left;
          const anchorY = drag.mode.includes('n') ? top + next.h : top;
          let w = next.w;
          let h = w / ratio;
          if (drag.mode === 'n' || drag.mode === 's') {
            h = next.h;
            w = h * ratio;
          }
          const maxW = drag.mode.includes('w') ? anchorX : box.w - anchorX;
          const maxH = drag.mode.includes('n') ? anchorY : box.h - anchorY;
          const fit = Math.min(1, maxW / Math.max(w, 1), maxH / Math.max(h, 1));
          w = Math.max(MIN_CROP, w * fit);
          h = w / ratio;
          next = {
            x: drag.mode.includes('w') ? anchorX - w : anchorX,
            y: drag.mode.includes('n') ? anchorY - h : anchorY,
            w,
            h,
          };
        }
      }
      setRect(next);
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [box.w, box.h, ratio]);

  const startDrag = (mode: CropHandle) => (event: React.PointerEvent) => {
    event.preventDefault();
    event.stopPropagation();
    dragRef.current = { mode, startX: event.clientX, startY: event.clientY, rect };
  };

  const apply = useCallback(async () => {
    if (!box.w || !box.h || !natural.w || busy) return;
    const scaleX = natural.w / box.w;
    const scaleY = natural.h / box.h;
    const sx = Math.round(rect.x * scaleX);
    const sy = Math.round(rect.y * scaleY);
    const sw = Math.max(1, Math.round(rect.w * scaleX));
    const sh = Math.max(1, Math.round(rect.h * scaleY));
    setBusy(true);
    setError('');
    try {
      const image = new Image();
      image.src = item.src;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no canvas context');
      ctx.drawImage(image, sx, sy, sw, sh, 0, 0, sw, sh);
      const isPng = item.src.startsWith('data:image/png');
      onApply(canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.92));
    } catch {
      setError('该图片无法裁剪（跨域或本地 file:// 路径受限）');
    } finally {
      setBusy(false);
    }
  }, [box.w, box.h, natural.w, natural.h, rect, item.src, busy, onApply]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Enter') void apply();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [apply, onClose]);

  const cropW = box.w ? Math.round(rect.w * (natural.w / box.w)) : 0;
  const cropH = box.h ? Math.round(rect.h * (natural.h / box.h)) : 0;

  return createPortal(
    <div className="fixed inset-0 z-[70] flex flex-col bg-black/88 p-4 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-3 px-1 pb-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-white/90">
          <Crop className="h-4 w-4 text-sky-400" />
          裁剪插图
          <span className="text-[10px] font-normal text-white/40">原图 {natural.w} × {natural.h}</span>
        </div>
        <div className="flex items-center gap-1">
          {CROP_RATIOS.map(option => (
            <button
              key={option.label}
              type="button"
              onClick={() => pickRatio(option.value)}
              className={`rounded-md px-2 py-1 text-[11px] transition-colors ${
                ratio === option.value ? 'bg-white/20 text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'
              }`}
            >
              {option.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => pickRatio(ratio)}
            title="重置选区"
            className="ml-1 rounded-md p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="关闭"
            className="rounded-md p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center overflow-hidden">
        <div className="relative select-none touch-none">
          <img
            ref={imgRef}
            src={item.src}
            alt={item.name}
            onLoad={handleLoad}
            draggable={false}
            className="block max-h-[70vh] max-w-[88vw] rounded-md"
          />
          {box.w > 0 && (
            <>
              {/* 选区外的暗色遮罩 */}
              <div className="pointer-events-none absolute left-0 top-0 bg-black/55" style={{ width: box.w, height: rect.y }} />
              <div
                className="pointer-events-none absolute left-0 bg-black/55"
                style={{ top: rect.y + rect.h, width: box.w, height: Math.max(0, box.h - rect.y - rect.h) }}
              />
              <div
                className="pointer-events-none absolute left-0 bg-black/55"
                style={{ top: rect.y, width: rect.x, height: rect.h }}
              />
              <div
                className="pointer-events-none absolute bg-black/55"
                style={{ top: rect.y, left: rect.x + rect.w, width: Math.max(0, box.w - rect.x - rect.w), height: rect.h }}
              />

              {/* 裁剪框 */}
              <div
                onPointerDown={startDrag('move')}
                className="absolute cursor-move border border-white/90 touch-none"
                style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
              >
                <div className="pointer-events-none absolute inset-0">
                  <div className="absolute left-1/3 top-0 h-full w-px bg-white/25" />
                  <div className="absolute left-2/3 top-0 h-full w-px bg-white/25" />
                  <div className="absolute left-0 top-1/3 h-px w-full bg-white/25" />
                  <div className="absolute left-0 top-2/3 h-px w-full bg-white/25" />
                </div>
                {CROP_HANDLES.map(handle => (
                  <div
                    key={handle.key}
                    onPointerDown={startDrag(handle.key)}
                    className={`absolute h-2.5 w-2.5 rounded-sm border border-sky-400 bg-white shadow ${handle.className}`}
                  />
                ))}
              </div>

              <div className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded bg-black/60 px-2 py-0.5 text-[10px] text-white/80">
                {cropW} × {cropH} px
              </div>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 px-1 pt-3">
        <div className="text-[10px] text-white/40">
          {error || '拖动选框移动位置，拖拽 8 个控制点调整范围；Enter 应用，Esc 取消'}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1.5 text-[11px] font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            取消
          </button>
          <button
            type="button"
            onClick={() => void apply()}
            disabled={busy}
            className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-sky-400 disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
            应用裁剪
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export const IllustrationPanel: React.FC<IllustrationPanelProps> = ({ nodeId, isDark }) => {
  const [images, setImages] = useState<IllustrationItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const [linkValue, setLinkValue] = useState('');
  const [notice, setNotice] = useState('');
  const [brokenId, setBrokenId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(false);
  const [cropTarget, setCropTarget] = useState<IllustrationItem | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLInputElement>(null);
  const noticeTimer = useRef<number | null>(null);

  const flash = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(''), 2600);
  }, []);

  useEffect(() => () => {
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
  }, []);

  // 从 IndexedDB 读取该卡片的插图
  useEffect(() => {
    let live = true;
    setLoaded(false);
    void loadIllustrations(nodeId).then(entry => {
      if (!live) return;
      setImages(entry.images);
      setActiveId(entry.activeId);
      setLoaded(true);
    });
    return () => {
      live = false;
    };
  }, [nodeId]);

  // 变更后写回 IndexedDB，并同步生成卡片角标用的小缩略图
  useEffect(() => {
    if (!loaded) return;
    let cancelled = false;
    void (async () => {
      const first = images[0];
      const cover = first ? await makeCoverThumb(first.src) : undefined;
      if (cancelled) return;
      try {
        await saveIllustrations(nodeId, {
          images,
          activeId,
          cover: cover
            ? { src: cover.src, tone: first.tone ?? cover.tone }
            : undefined,
        });
        window.dispatchEvent(new CustomEvent(ILLUS_UPDATED_EVENT, { detail: nodeId }));
      } catch {
        flash('插图保存失败，可能是浏览器存储空间不足');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [images, activeId, nodeId, loaded, flash]);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setZoom(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoom]);

  // 为历史缓存补齐明暗标记（只对缺少标记的图片各判断一次）
  useEffect(() => {
    const pending = images.filter(item => !item.tone);
    if (!pending.length) return;
    let cancelled = false;
    void (async () => {
      const detected: Record<string, 'light' | 'dark'> = {};
      for (const item of pending) {
        const tone = await detectTone(item.src);
        if (tone) detected[item.id] = tone;
      }
      if (cancelled || !Object.keys(detected).length) return;
      setImages(prev => prev.map(item => (detected[item.id] ? { ...item, tone: detected[item.id] } : item)));
    })();
    return () => {
      cancelled = true;
    };
  }, [images]);

  const addFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList).filter(
        file => file.type.startsWith('image/') || IMAGE_EXT.test(file.name)
      );
      if (!files.length) {
        flash('未识别到可用的图片文件');
        return;
      }
      setBusy(true);
      const added: IllustrationItem[] = [];
      for (const file of files.slice(0, MAX_FILES)) {
        try {
          const src = await compressImage(file);
          if (!src) continue;
          const relative = (file as File & { webkitRelativePath?: string }).webkitRelativePath || '';
          added.push({
            id: uid(),
            name: file.name,
            path: relative || file.name,
            src,
            kind: 'file',
            tone: (await detectTone(src)) ?? undefined,
          });
        } catch {
          // 单张读取失败不影响其余图片
        }
      }
      setBusy(false);
      if (!added.length) {
        flash('图片读取失败');
        return;
      }
      setImages(prev => [...prev, ...added]);
      setActiveId(added[0].id);
      setBrokenId(null);
      flash(
        files.length > MAX_FILES
          ? `已添加 ${added.length} 张（单次最多 ${MAX_FILES} 张）`
          : `已添加 ${added.length} 张插图`
      );
    },
    [flash]
  );

  const addLink = useCallback(
    (raw: string) => {
      const value = raw.trim().replace(/^["']|["']$/g, '');
      if (!value) return;
      const probe = new Image();
      probe.onload = async () => {
        const item: IllustrationItem = {
          id: uid(),
          name: value.split(/[\\/]/).pop() || value,
          path: value,
          src: value,
          kind: 'link',
          tone: (await detectTone(value)) ?? undefined,
        };
        setImages(prev => [...prev, item]);
        setActiveId(item.id);
        setBrokenId(null);
        setShowLink(false);
        setLinkValue('');
        flash('已添加图片链接');
      };
      probe.onerror = () => flash('该链接无法加载图片，请检查路径');
      probe.src = value;
    },
    [flash]
  );

  const removeImage = (id: string) => {
    setImages(prev => {
      const next = prev.filter(item => item.id !== id);
      if (id === activeId) setActiveId(next[0]?.id ?? null);
      return next;
    });
    setBrokenId(current => (current === id ? null : current));
  };

  const clearAll = () => {
    setImages([]);
    setActiveId(null);
    setBrokenId(null);
    flash('已清空当前卡片的插图');
  };

  const handleCropApply = async (nextSrc: string) => {
    const id = cropTarget?.id;
    if (!id) return;
    const tone = (await detectTone(nextSrc)) ?? undefined;
    setImages(prev =>
      prev.map(item => (item.id === id ? { ...item, src: nextSrc, tone: tone ?? item.tone } : item))
    );
    setBrokenId(null);
    setCropTarget(null);
    flash('已应用裁剪');
  };

  const active = images.find(item => item.id === activeId) || images[0] || null;

  // 深色模式下，浅底插图自动反色（反色后再旋转色相，避免彩色部分偏色）
  const invertStyle: React.CSSProperties = { filter: 'invert(1) hue-rotate(180deg)' };
  const shouldInvert = (item: IllustrationItem | null) => Boolean(isDark && item && item.tone === 'light');
  const cycleTone = (id: string) => {
    setImages(prev =>
      prev.map(item => (item.id === id ? { ...item, tone: item.tone === 'light' ? 'dark' : 'light' } : item))
    );
  };

  return (
    <div
      onDragOver={event => {
        event.preventDefault();
        event.stopPropagation();
        setDragOver(true);
      }}
      onDragLeave={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragOver(false);
      }}
      onDrop={event => {
        event.preventDefault();
        event.stopPropagation();
        setDragOver(false);
        const transfer = event.dataTransfer;
        if (transfer.files && transfer.files.length) {
          void addFiles(transfer.files);
          return;
        }
        const text = transfer.getData('text/uri-list') || transfer.getData('text/plain');
        if (text.trim()) addLink(text);
      }}
      className={`group rounded-xl p-0 transition-all ${
        dragOver ? 'ring-2 ring-sky-400/70' : ''
      }`}
    >
      <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
        <div className="flex items-center gap-1.5">
          <ImagePlus className={`h-4 w-4 ${isDark ? 'text-sky-400' : 'text-sky-600'}`} />
          <span className={isDark ? 'text-zinc-200' : 'text-slate-800'}>插图</span>
          {images.length > 0 && (
            <span className={`text-[10px] font-normal ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>
              · {images.length} 张
            </span>
          )}
          {busy && (
            <Loader2 className={`h-3 w-3 animate-spin ${isDark ? 'text-zinc-400' : 'text-slate-500'}`} />
          )}
        </div>
        <div className="flex items-center gap-0.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
          <ToolButton
            label="选择图片"
            icon={<ImagePlus className="h-3.5 w-3.5" />}
            isDark={isDark}
            onClick={() => fileRef.current?.click()}
          />
          <ToolButton
            label="选择文件夹"
            icon={<FolderOpen className="h-3.5 w-3.5" />}
            isDark={isDark}
            onClick={() => folderRef.current?.click()}
          />
          <ToolButton
            label="添加图片链接"
            icon={<Link2 className="h-3.5 w-3.5" />}
            isDark={isDark}
            active={showLink}
            onClick={() => setShowLink(value => !value)}
          />
          {active && (
            <ToolButton
              label="裁剪插图"
              icon={<Crop className="h-3.5 w-3.5" />}
              isDark={isDark}
              onClick={() => setCropTarget(active)}
            />
          )}
          {images.length > 0 && (
            <ToolButton
              label="清空插图"
              icon={<Trash2 className="h-3.5 w-3.5" />}
              isDark={isDark}
              danger
              onClick={clearAll}
            />
          )}
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={event => {
          if (event.target.files) void addFiles(event.target.files);
          event.target.value = '';
        }}
      />
      <input
        ref={folderRef}
        type="file"
        multiple
        className="hidden"
        onChange={event => {
          if (event.target.files) void addFiles(event.target.files);
          event.target.value = '';
        }}
        {...({ webkitdirectory: '', directory: '' } as any)}
      />

      {!active && (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className={`flex w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed px-3 py-6 transition-colors ${
            dragOver
              ? isDark
                ? 'border-sky-400 bg-sky-500/10'
                : 'border-sky-400 bg-sky-50'
              : isDark
              ? 'border-[#2f3647] hover:border-sky-500/60 hover:bg-[#171c28]'
              : 'border-slate-300 hover:border-sky-400 hover:bg-white'
          }`}
        >
          <ImagePlus className={`h-5 w-5 ${isDark ? 'text-zinc-500' : 'text-slate-400'}`} />
          <span className={`text-[11px] font-medium ${isDark ? 'text-zinc-300' : 'text-slate-600'}`}>
            拖拽图片到此处，或点击选择
          </span>
          <span className={`text-[10px] ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>
            PNG / JPG / WebP / SVG，支持整文件夹导入
          </span>
        </button>
      )}

      {active && (
        <div className="overflow-hidden rounded-lg bg-transparent">
          {brokenId === active.id ? (
            <div className={`flex h-28 flex-col items-center justify-center gap-1 text-[11px] ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>
              <ImageOff className="h-5 w-5" />
              图片加载失败，请检查路径
            </div>
          ) : (
            <div className="group/img relative">
              <img
                src={active.src}
                alt={active.name}
                onClick={() => setZoom(true)}
                onError={() => setBrokenId(active.id)}
                style={shouldInvert(active) ? invertStyle : undefined}
                className="mx-auto block max-h-[70vh] w-full cursor-zoom-in object-contain"
              />
              <span className="pointer-events-none absolute bottom-1.5 right-1.5 flex items-center gap-1 rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover/img:opacity-100">
                <ZoomIn className="h-3 w-3" />
                点击放大
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 px-2 py-1.5">
            <div className={`min-w-0 flex-1 truncate text-[11px] ${isDark ? 'text-zinc-400' : 'text-slate-600'}`} title={active.path}>
              {active.path}
            </div>
            <button
              type="button"
              onClick={() => cycleTone(active.id)}
              title={
                active.tone === 'light'
                  ? isDark
                    ? '浅底插图（深色模式已反色），点击切换判断'
                    : '浅底插图，点击切换判断'
                  : active.tone === 'dark'
                  ? '深底插图，点击切换判断'
                  : '尚未识别底色，点击设为浅底'
              }
              className={`shrink-0 rounded p-1 transition-colors ${
                isDark
                  ? 'text-zinc-500 hover:bg-[#1c2230] hover:text-zinc-300'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
              }`}
            >
              {active.tone === 'light' ? (
                <Moon className="h-3.5 w-3.5" />
              ) : active.tone === 'dark' ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <CircleDashed className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => removeImage(active.id)}
              className={`shrink-0 rounded-md p-1 transition-colors ${
                isDark
                  ? 'text-zinc-500 hover:bg-rose-950/50 hover:text-rose-300'
                  : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600'
              }`}
              aria-label="移除该插图"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {images.length > 1 && (
        <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
          {images.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              title={item.path}
              className={`h-12 w-12 shrink-0 overflow-hidden rounded-md border-2 transition-all ${
                item.id === active?.id
                  ? 'border-sky-400 opacity-100'
                  : isDark
                  ? 'border-[#2a3040] opacity-60 hover:opacity-100'
                  : 'border-slate-200 opacity-60 hover:opacity-100'
              }`}
            >
              <img
                src={item.src}
                alt={item.name}
                style={shouldInvert(item) ? invertStyle : undefined}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {showLink && (
        <div className="mt-2 flex items-center gap-1.5">
          <input
            autoFocus
            value={linkValue}
            onChange={event => setLinkValue(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter') addLink(linkValue);
              if (event.key === 'Escape') setShowLink(false);
            }}
            placeholder="如 ../03_插图/fig3-5.png 或 https://…"
            className={`min-w-0 flex-1 rounded-lg border px-2 py-1 text-[11px] outline-none transition-colors ${
              isDark
                ? 'bg-[#0b0e14] border-[#2a3040] text-zinc-200 placeholder:text-zinc-600 focus:border-sky-500'
                : 'bg-white border-slate-200 text-slate-700 placeholder:text-slate-400 focus:border-sky-400'
            }`}
          />
          <button
            type="button"
            onClick={() => addLink(linkValue)}
            className={`shrink-0 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
              isDark
                ? 'border-sky-500/60 text-sky-300 hover:bg-sky-500/10'
                : 'border-sky-300 text-sky-700 hover:bg-sky-50'
            }`}
          >
            载入
          </button>
        </div>
      )}

      {notice && (
        <div className={`mt-1.5 text-[10px] ${isDark ? 'text-sky-300' : 'text-sky-600'}`}>{notice}</div>
      )}

      {cropTarget && (
        <CropDialog
          item={cropTarget}
          onClose={() => setCropTarget(null)}
          onApply={source => void handleCropApply(source)}
        />
      )}

      {/* 放大预览：详情抽屉带 backdrop-blur，会成为 fixed 的包含块；
          必须 portal 到 body，才能铺满整个网页窗口而不是被限制在抽屉里 */}
      {zoom && active && createPortal(
        <div
          onClick={() => setZoom(false)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-6 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setZoom(false)}
            className="absolute right-5 top-5 rounded-lg p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="关闭预览"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={active.src}
            alt={active.name}
            onClick={event => event.stopPropagation()}
            style={shouldInvert(active) ? invertStyle : undefined}
            className="max-h-[86vh] max-w-[90vw] rounded-lg object-contain shadow-2xl"
          />
        </div>,
        document.body
      )}
    </div>
  );
};
