/**
 * 稳定 RSS 入口（若失效，对应区块会返回 error，不拖垮其它块）。
 * 验证日期：2026-03-29
 */
export const FEEDS = {
  /** 掘金 — 热门文章聚合（官方 RSS 域名常见变更，以可访问为准） */
  juejin: "https://juejin.cn/rss",
  /** 36氪 — 快讯/资讯 */
  kr36: "https://36kr.com/feed",
  /** 虎嗅 — 首页精选 */
  huxiu: "https://www.huxiu.com/rss/0.xml",
} as const;
