/**
 * 微博热搜 — 数据来源：weibo.com 侧栏公开 JSON（ajax/side/hotSearch）。
 * 风险：非官方文档化契约，可能随产品调整；仅聚合公开热搜词，不绕过登录。
 */
import { BROWSER_HEADERS, sourceFetchJson } from "@/lib/sources/http";
import type { TrendItem } from "@/lib/sources/types";
import { SourceFetchError } from "@/lib/sources/types";

const HOT_SEARCH_URL = "https://weibo.com/ajax/side/hotSearch";

interface WeiboHotRealtime {
  word?: string;
  note?: string;
  num?: number;
  rank?: number;
}

interface WeiboHotResponse {
  ok?: number;
  data?: {
    realtime?: WeiboHotRealtime[];
    hotgov?: { word?: string; note?: string; url?: string };
  };
  error?: string;
}

function topicUrl(word: string): string {
  const q = encodeURIComponent(word.trim());
  return `https://s.weibo.com/weibo?q=${q}`;
}

export async function fetchWeiboTrends(): Promise<TrendItem[]> {
  const json = await sourceFetchJson<WeiboHotResponse>(HOT_SEARCH_URL, {
    headers: {
      ...BROWSER_HEADERS,
      Referer: "https://weibo.com/",
    },
  });

  if (json.error === "Forbidden" || json.ok !== 1 || !json.data) {
    throw new SourceFetchError("WEIBO", "微博热搜接口不可用（可能被风控或需浏览器环境）");
  }

  const out: TrendItem[] = [];
  const rt = json.data.realtime ?? [];
  for (let i = 0; i < Math.min(rt.length, 40); i++) {
    const row = rt[i];
    const title = (row.note ?? row.word ?? "").trim();
    if (!title) continue;
    const w = (row.word ?? row.note ?? title).trim();
    out.push({
      id: `weibo-${i}-${w}`,
      title,
      url: topicUrl(w),
      rank: typeof row.rank === "number" ? row.rank + 1 : i + 1,
      heat: row.num != null ? String(row.num) : null,
    });
  }

  if (!out.length && json.data.hotgov?.word) {
    const w = json.data.hotgov.word.trim();
    out.push({
      id: "weibo-gov-0",
      title: json.data.hotgov.note?.trim() || w,
      url: json.data.hotgov.url?.trim() || topicUrl(w),
      rank: 1,
      heat: null,
    });
  }

  if (!out.length) {
    throw new SourceFetchError("WEIBO", "微博热搜返回空列表");
  }
  return out;
}
