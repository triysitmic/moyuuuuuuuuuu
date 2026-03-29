import type { SourceConfig } from "@/lib/sources/types";
import { FEEDS } from "@/lib/sources/config/feeds";
import { fetchGithubReposSearch } from "@/lib/sources/github";
import { fetchHackerNewsTop } from "@/lib/sources/hn";
import { createRssFetcher } from "@/lib/sources/rss";

function stubFetch(): Promise<import("@/lib/sources/types").TrendItem[]> {
  return Promise.resolve([]);
}

const GITHUB_NOTE =
  "数据来自 GitHub Search API（近 7 天新建仓库按 Star 排序），与网页 Trending 页不完全一致。";

/**
 * WP02：HN / GitHub / RSS；其余来源仍为 WP03 stub。
 */
export const SOURCE_REGISTRY: SourceConfig[] = [
  { id: "weibo", displayName: "微博热搜", enabled: true, minIntervalMs: 30_000, cacheTtlMs: 120_000, fetchItems: stubFetch },
  { id: "zhihu", displayName: "知乎热搜", enabled: true, minIntervalMs: 30_000, cacheTtlMs: 120_000, fetchItems: stubFetch },
  { id: "nga", displayName: "NGA", enabled: true, minIntervalMs: 45_000, cacheTtlMs: 180_000, fetchItems: stubFetch },
  { id: "bilibili", displayName: "哔哩哔哩", enabled: true, minIntervalMs: 30_000, cacheTtlMs: 120_000, fetchItems: stubFetch },
  { id: "v2ex", displayName: "V2EX", enabled: true, minIntervalMs: 30_000, cacheTtlMs: 120_000, fetchItems: stubFetch },
  { id: "juejin", displayName: "掘金", enabled: true, minIntervalMs: 45_000, cacheTtlMs: 180_000, fetchItems: createRssFetcher(FEEDS.juejin) },
  {
    id: "github",
    displayName: "GitHub",
    enabled: true,
    minIntervalMs: 60_000,
    cacheTtlMs: 300_000,
    dataSourceNote: GITHUB_NOTE,
    fetchItems: fetchGithubReposSearch,
  },
  { id: "hn", displayName: "Hacker News", enabled: true, minIntervalMs: 30_000, cacheTtlMs: 120_000, fetchItems: fetchHackerNewsTop },
  { id: "kr36", displayName: "36氪", enabled: true, minIntervalMs: 60_000, cacheTtlMs: 300_000, fetchItems: createRssFetcher(FEEDS.kr36) },
  { id: "huxiu", displayName: "虎嗅", enabled: true, minIntervalMs: 60_000, cacheTtlMs: 300_000, fetchItems: createRssFetcher(FEEDS.huxiu) },
];

export function getSourceConfig(id: string): SourceConfig | undefined {
  return SOURCE_REGISTRY.find((s) => s.id === id);
}
