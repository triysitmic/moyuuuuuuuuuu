/**
 * 哔哩哔哩 — 数据来源：api.bilibili.com 全站排行榜（官方公开接口）。
 * 风险：需浏览器 UA/Referer，否则可能返回风控码；-352 等需用户侧网络环境。
 */
import { BROWSER_HEADERS, sourceFetchJson } from "@/lib/sources/http";
import type { TrendItem } from "@/lib/sources/types";
import { SourceFetchError } from "@/lib/sources/types";

const RANK_URL = "https://api.bilibili.com/x/web-interface/ranking/v2?rid=0&type=all";

interface BiliItem {
  title?: string;
  aid?: number;
  bvid?: string;
}

interface BiliRankingResponse {
  code?: number;
  message?: string;
  data?: {
    list?: BiliItem[];
  };
}

function videoUrl(it: BiliItem): string {
  if (it.bvid) return `https://www.bilibili.com/video/${it.bvid}`;
  if (it.aid) return `https://www.bilibili.com/video/av${it.aid}`;
  return "https://www.bilibili.com";
}

export async function fetchBilibiliTrends(): Promise<TrendItem[]> {
  const json = await sourceFetchJson<BiliRankingResponse>(RANK_URL, {
    headers: {
      ...BROWSER_HEADERS,
      Referer: "https://www.bilibili.com/",
    },
  });

  if (json.code !== 0 || !json.data?.list?.length) {
    throw new SourceFetchError(
      "BILIBILI",
      json.message && json.code !== 0 ? `哔哩哔哩接口: ${json.message} (${json.code})` : "哔哩哔哩排行榜不可用",
    );
  }

  const list = json.data.list;
  const out: TrendItem[] = [];
  for (let i = 0; i < Math.min(list.length, 40); i++) {
    const row = list[i];
    const title = (row.title ?? "").trim();
    if (!title) continue;
    const idKey = row.bvid ?? String(row.aid ?? i);
    out.push({
      id: `bili-${idKey}`,
      title,
      url: videoUrl(row),
      rank: i + 1,
      heat: null,
    });
  }

  if (!out.length) {
    throw new SourceFetchError("BILIBILI", "哔哩哔哩排行榜解析为空");
  }
  return out;
}
