/**
 * 知乎 — 数据来源：www.zhihu.com/api/v4/search/preset_words（公开热搜词接口）。
 * 风险：非「热搜榜」完整列表，但为公开 JSON；链接指向站内搜索页。
 */
import { BROWSER_HEADERS, sourceFetchJson } from "@/lib/sources/http";
import type { TrendItem } from "@/lib/sources/types";
import { SourceFetchError } from "@/lib/sources/types";

const PRESET_URL = "https://www.zhihu.com/api/v4/search/preset_words";

interface PresetWord {
  query?: string;
  real_query?: string;
}

interface PresetResponse {
  error?: unknown;
  preset_words?: {
    words?: PresetWord[];
  };
}

function searchUrl(q: string): string {
  return `https://www.zhihu.com/search?q=${encodeURIComponent(q)}&type=content`;
}

export async function fetchZhihuTrends(): Promise<TrendItem[]> {
  const json = await sourceFetchJson<PresetResponse>(PRESET_URL, {
    headers: {
      ...BROWSER_HEADERS,
      Referer: "https://www.zhihu.com/",
    },
  });

  if (json.error != null) {
    throw new SourceFetchError("ZHIHU", "知乎热搜词接口拒绝访问");
  }

  const words = json.preset_words?.words ?? [];
  const out: TrendItem[] = [];
  for (let i = 0; i < Math.min(words.length, 40); i++) {
    const w = words[i];
    const title = (w.real_query ?? w.query ?? "").trim();
    if (!title) continue;
    out.push({
      id: `zhihu-${i}-${title}`,
      title,
      url: searchUrl(title),
      rank: i + 1,
      heat: null,
    });
  }

  if (!out.length) {
    throw new SourceFetchError("ZHIHU", "知乎热搜词接口返回空列表");
  }
  return out;
}
