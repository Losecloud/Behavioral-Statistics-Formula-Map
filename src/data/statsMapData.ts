import type { StatNode, StatEdge, StrongLink } from '../types/stats';

/**
 * 公式源流图数据来自外部独立数据文件 data/statsMapData.js，
 * 在应用脚本执行前通过 <script src="data/statsMapData.js"> 注入到 window.STATS_MAP_DATA。
 * 这样构建产物可直接双击打开（离线 file://），修改数据后刷新页面即可生效，无需重新构建。
 */
export interface ClusterConfig {
  id: string;
  name: string;
  chapterRange: string;
  color: string;
}

export interface StatsMapDataBundle {
  nodes: StatNode[];
  edges: StatEdge[];
  strongLinks?: StrongLink[];
  clusters: ClusterConfig[];
  mermaid: string;
}

declare global {
  interface Window {
    STATS_MAP_DATA?: StatsMapDataBundle;
  }
}

const DATA: StatsMapDataBundle =
  (typeof window !== 'undefined' && window.STATS_MAP_DATA) || {
    nodes: [],
    edges: [],
    strongLinks: [],
    clusters: [],
    mermaid: '',
  };

export const STATS_NODES: StatNode[] = DATA.nodes;
export const STATS_EDGES: StatEdge[] = DATA.edges;
export const STRONG_LINKS: StrongLink[] = DATA.strongLinks || [];
export const CLUSTERS_CONFIG: ClusterConfig[] = DATA.clusters;
