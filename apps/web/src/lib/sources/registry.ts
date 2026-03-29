import { fetchBilibiliTrends } from "@/lib/sources/bilibili";
import { FEEDS } from "@/lib/sources/config/feeds";
import { fetchGithubReposSearch } from "@/lib/sources/github";
import { fetchHackerNewsTop } from "@/lib/sources/hn";
import { createRssFetcher } from "@/lib/sources/rss";
import type { SourceConfig } from "@/lib/sources/types";
import { fetchWeiboTrends } from "@/lib/sources/weibo";
import { fetchZhihuTrends } from "@/lib/sources/zhihu";

const GITHUB_NOTE =
  "数据来自 GitHub Search API（近 7 天新建仓库按 Star 排序），与网页 Trending 页不完全一致。";

/**
 * HN / GitHub / RSS（掘金、36氪）；微博、知乎、哔哩哔哩。
 */
export const SOURCE_REGISTRY: SourceConfig[] = [
  { id: "weibo", displayName: "微博热搜", enabled: true, minIntervalMs: 30_000, cacheTtlMs: 120_000, fetchItems: fetchWeiboTrends },
  { id: "zhihu", displayName: "知乎热搜", enabled: true, minIntervalMs: 30_000, cacheTtlMs: 120_000, fetchItems: fetchZhihuTrends },
  { id: "bilibili", displayName: "哔哩哔哩", enabled: true, minIntervalMs: 30_000, cacheTtlMs: 120_000, fetchItems: fetchBilibiliTrends },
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
];

export function getSourceConfig(id: string): SourceConfig | undefined {
  return SOURCE_REGISTRY.find((s) => s.id === id);
}
