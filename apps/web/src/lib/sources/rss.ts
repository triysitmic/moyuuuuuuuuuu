import Parser from "rss-parser";
import type { TrendItem } from "@/lib/sources/types";
import { SourceFetchError } from "@/lib/sources/types";

const UA = "moyu-trends-aggregator/0.1 (WP02 RSS; +https://github.com/)";
const TIMEOUT_MS = 10_000;

function hashLink(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  }
  return `r${(h >>> 0).toString(16)}`;
}

/**
 * 通用 RSS → TrendItem（FR-011 / FR-014 / FR-015）。
 */
export function createRssFetcher(feedUrl: string): () => Promise<TrendItem[]> {
  return () => fetchRssFeed(feedUrl);
}

export async function fetchRssFeed(feedUrl: string): Promise<TrendItem[]> {
  const parser = new Parser();

  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const raw = await fetch(feedUrl, {
      signal: controller.signal,
      headers: { "User-Agent": UA, Accept: "application/rss+xml, application/xml, text/xml, */*" },
    });
    if (!raw.ok) {
      throw new SourceFetchError("RSS_HTTP", `Feed 返回 ${raw.status}`);
    }
    const text = await raw.text();
    const feed = await parser.parseString(text);
    const items: TrendItem[] = [];
    let rank = 1;
    for (const it of feed.items ?? []) {
      const title = it.title?.trim();
      const link = it.link?.trim();
      if (!title || !link) continue;
      try {
        const u = new URL(link);
        if (u.protocol !== "http:" && u.protocol !== "https:") continue;
      } catch {
        continue;
      }
      items.push({
        id: hashLink(link),
        title,
        url: link,
        rank,
        heat: null,
        publishedAt: it.isoDate ?? it.pubDate ?? null,
      });
      rank += 1;
      if (items.length >= 30) break;
    }
    return items;
  } catch (e) {
    if (e instanceof SourceFetchError) throw e;
    if (e instanceof Error && e.name === "AbortError") {
      throw new SourceFetchError("RSS_TIMEOUT", "RSS 请求超时");
    }
    throw new SourceFetchError("RSS", e instanceof Error ? e.message : "RSS 解析失败");
  } finally {
    clearTimeout(t);
  }
}
