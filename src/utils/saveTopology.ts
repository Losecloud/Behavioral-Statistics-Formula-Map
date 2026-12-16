import { STATS_NODES, STATS_EDGES } from '../data/statsMapData';
import { collectIllustrations, type IllustrationItem } from '../components/IllustrationPanel';

export interface SaveTopologyResult {
  mode: 'fs' | 'download' | 'cancelled' | 'error';
  message: string;
}

const EXT_BY_MIME: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'image/bmp': 'bmp',
};

const extensionOf = (item: IllustrationItem): string => {
  const mime = /^data:([^;,]+)/.exec(item.src)?.[1]?.toLowerCase() || '';
  if (EXT_BY_MIME[mime]) return EXT_BY_MIME[mime];
  const named = /\.([a-z0-9]+)$/i.exec(item.name);
  return named ? named[1].toLowerCase() : 'png';
};

const safeSegment = (value: string) =>
  value.replace(/[\\/:*?"<>|\s]+/g, '_').replace(/_+/g, '_').slice(0, 60) || 'image';

const dataUrlToBlob = (src: string): Blob => {
  const match = /^data:([^;,]+)(;base64)?,([\s\S]*)$/.exec(src);
  if (!match) throw new Error('invalid data url');
  const raw = match[2] ? atob(match[3]) : decodeURIComponent(match[3]);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return new Blob([bytes], { type: match[1] });
};

const writeFile = async (
  dir: FileSystemDirectoryHandle,
  name: string,
  data: Blob | string
) => {
  const handle = await dir.getFileHandle(name, { create: true });
  const writable = await handle.createWritable();
  await writable.write(data);
  await writable.close();
};

const buildPayload = (
  entries: Awaited<ReturnType<typeof collectIllustrations>>,
  fileMap: Map<string, string>
) => {
  const illustrations: Record<string, { activeId: string | null; images: unknown[] }> = {};

  Object.entries(entries).forEach(([nodeId, entry]) => {
    illustrations[nodeId] = {
      activeId: entry.activeId,
      images: entry.images.map(item => {
        const meta = {
          id: item.id,
          name: item.name,
          path: item.path,
          kind: item.kind,
          tone: item.tone ?? null,
        };
        const saved = fileMap.get(`${nodeId}:${item.id}`);
        return saved ? { ...meta, file: `images/${saved}` } : { ...meta, src: item.src };
      }),
    };
  });

  return {
    format: 'behavioral-stats-canvas-topology',
    version: 1,
    savedAt: new Date().toISOString(),
    canvas: {
      nodes: STATS_NODES.map(n => ({
        id: n.id,
        name: n.name,
        x: n.x,
        y: n.y,
        width: n.width ?? null,
        height: n.height ?? null,
        cluster: n.cluster,
        chapter: n.chapter,
      })),
      edges: STATS_EDGES.map(e => ({ ...e })),
    },
    illustrations,
  };
};

const downloadJson = (payload: unknown) => {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'canvas-topology.json';
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
};

/**
 * Ctrl+S：导出画布拓扑（节点坐标 / 连线）与全部插图配置。
 * 优先通过 File System Access API 写入用户选择的 data 目录（插图落到 images/），
 * 环境不支持时退化为下载内嵌 dataURL 的 JSON。
 */
export const saveCanvasTopology = async (): Promise<SaveTopologyResult> => {
  const entries = await collectIllustrations();
  const picker = (window as unknown as { showDirectoryPicker?: (options?: unknown) => Promise<FileSystemDirectoryHandle> })
    .showDirectoryPicker;

  let dir: FileSystemDirectoryHandle | null = null;
  if (typeof picker === 'function') {
    try {
      const picked = await picker({ mode: 'readwrite', id: 'stats-canvas-topology' });
      // 用户若选的是项目根目录，则自动下钻到 data/；选 data/ 则直接使用
      if (picked.name !== 'data') {
        try {
          dir = await picked.getDirectoryHandle('data');
        } catch {
          dir = picked;
        }
      } else {
        dir = picked;
      }
    } catch (error) {
      const name = (error as DOMException)?.name;
      if (name === 'AbortError' || name === 'NotAllowedError') {
        return { mode: 'cancelled', message: '已取消保存' };
      }
      dir = null;
    }
  }

  if (dir) {
    try {
      const imagesDir = await dir.getDirectoryHandle('images', { create: true });
      const fileMap = new Map<string, string>();
      const usedNames = new Set<string>();

      for (const [nodeId, entry] of Object.entries(entries)) {
        for (const item of entry.images) {
          if (item.kind !== 'file' || !item.src.startsWith('data:')) continue;
          const ext = extensionOf(item);
          const stem = safeSegment(item.name.replace(/\.[^.]+$/, '') || 'image');
          let fileName = `${nodeId}__${item.id}__${stem}.${ext}`;
          let index = 1;
          while (usedNames.has(fileName)) {
            fileName = `${nodeId}__${item.id}__${stem}_${index}.${ext}`;
            index += 1;
          }
          usedNames.add(fileName);
          await writeFile(imagesDir, fileName, dataUrlToBlob(item.src));
          fileMap.set(`${nodeId}:${item.id}`, fileName);
        }
      }

      await writeFile(dir, 'canvas-topology.json', JSON.stringify(buildPayload(entries, fileMap), null, 2));
      return {
        mode: 'fs',
        message: `已保存 canvas-topology.json，插图 ${fileMap.size} 张写入 data/images/`,
      };
    } catch {
      // 写盘失败则继续走下载分支
    }
  }

  downloadJson(buildPayload(entries, new Map()));
  return {
    mode: 'download',
    message: '已下载 canvas-topology.json（当前环境无法直接写盘，插图以 dataURL 内嵌）',
  };
};
