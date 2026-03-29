import type { SourceConfig } from "@/lib/sources/types";

function stubFetch(): Promise<import("@/lib/sources/types").TrendItem[]> {
  return Promise.resolve([]);
}

/**
 * All trend sources (WP01: stub fetchers; replaced in WP02/WP03).
 */
export const SOURCE_REGISTRY: SourceConfig[] = [
  { id: "weibo", displayName: "微博热搜", enabled: true, minIntervalMs: 30_000, cacheTtlMs: 120_000, fetchItems: stubFetch },
  { id: "zhihu", displayName: "知乎热搜", enabled: true, minIntervalMs: 30_000, cacheTtlMs: 120_000, fetchItems: stubFetch },
  { id: "nga", displayName: "NGA", enabled: true, minIntervalMs: 45_000, cacheTtlMs: 180_000, fetchItems: stubFetch },
  { id: "bilibili", displayName: "哔哩哔哩", enabled: true, minIntervalMs: 30_000, cacheTtlMs: 120_000, fetchItems: stubFetch },
  { id: "v2ex", displayName: "V2EX", enabled: true, minIntervalMs: 30_000, cacheTtlMs: 120_000, fetchItems: stubFetch },
  { id: "juejin", displayName: "掘金", enabled: true, minIntervalMs: 45_000, cacheTtlMs: 180_000, fetchItems: stubFetch },
  { id: "github", displayName: "GitHub", enabled: true, minIntervalMs: 60_000, cacheTtlMs: 300_000, fetchItems: stubFetch },
  { id: "hn", displayName: "Hacker News", enabled: true, minIntervalMs: 30_000, cacheTtlMs: 120_000, fetchItems: stubFetch },
  { id: "kr36", displayName: "36氪", enabled: true, minIntervalMs: 60_000, cacheTtlMs: 300_000, fetchItems: stubFetch },
  { id: "huxiu", displayName: "虎嗅", enabled: true, minIntervalMs: 60_000, cacheTtlMs: 300_000, fetchItems: stubFetch },
];

export function getSourceConfig(id: string): SourceConfig | undefined {
  return SOURCE_REGISTRY.find((s) => s.id === id);
}
