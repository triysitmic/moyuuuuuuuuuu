/**
 * V2EX — 数据来源：www.v2ex.com/api/topics/hot.json（站点公开文档化 API）。
 * 风险：部分地区网络不可达；保持低频请求依赖全局缓存与频控。
 */
import { BROWSER_HEADERS, sourceFetchJson } from "@/lib/sources/http";
import type { TrendItem } from "@/lib/sources/types";
import { SourceFetchError } from "@/lib/sources/types";

const HOT_JSON = "https://www.v2ex.com/api/topics/hot.json";

interface V2Topic {
  id?: number;
  title?: string;
  url?: string;
}

export async function fetchV2exTrends(): Promise<TrendItem[]> {
  const list = await sourceFetchJson<V2Topic[]>(HOT_JSON, {
    headers: {
      ...BROWSER_HEADERS,
      Referer: "https://www.v2ex.com/",
    },
  });

  if (!Array.isArray(list) || !list.length) {
    throw new SourceFetchError("V2EX", "V2EX hot 列表为空或格式变化");
  }

  const out: TrendItem[] = [];
  for (let i = 0; i < Math.min(list.length, 40); i++) {
    const t = list[i];
    const title = (t.title ?? "").trim();
    const url = (t.url ?? "").trim();
    if (!title || !url) continue;
    out.push({
      id: `v2ex-${t.id ?? i}`,
      title,
      url,
      rank: i + 1,
      heat: null,
    });
  }

  if (!out.length) {
    throw new SourceFetchError("V2EX", "V2EX 无有效条目");
  }
  return out;
}
