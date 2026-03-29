/**
 * NGA — 合规说明：热帖区公开接口在匿名环境下常返回「未登录」JSON（见 thread.php?lite=js）。
 * 不采用高频 HTML 抓取作为唯一方案（C-005）。若未来出现稳定 RSS/公开 API，应替换。
 */
import { BROWSER_HEADERS, sourceFetchJson } from "@/lib/sources/http";
import type { TrendItem } from "@/lib/sources/types";
import { SourceFetchError } from "@/lib/sources/types";

/** 公开文档的 lite=js 入口；未登录时返回 JSON 错误而非帖子列表。 */
const NGA_TRY_URL = "https://ngabbs.com/thread.php?fid=-7&lite=js&noprefix";

function impliesLoginRequired(json: unknown): boolean {
  const s = JSON.stringify(json);
  return (
    s.includes("nuke.php?__lib=login") ||
    s.includes("__lib=login") ||
    (typeof json === "object" &&
      json !== null &&
      "data" in json &&
      typeof (json as { data?: { __MESSAGE?: unknown } }).data?.__MESSAGE === "object")
  );
}

export async function fetchNgaTrends(): Promise<TrendItem[]> {
  let json: unknown;
  try {
    json = await sourceFetchJson(NGA_TRY_URL, {
      headers: {
        ...BROWSER_HEADERS,
        Referer: "https://ngabbs.com/",
      },
    });
  } catch (e) {
    throw new SourceFetchError(
      "NGA",
      e instanceof SourceFetchError ? `NGA: ${e.message}` : "NGA 接口不可达",
    );
  }

  if (impliesLoginRequired(json)) {
    throw new SourceFetchError(
      "NGA_LOGIN",
      "NGA 热帖区需登录后访问；本聚合不绕过登录（C-001）",
    );
  }

  throw new SourceFetchError(
    "NGA",
    "NGA 暂无可用的匿名榜单数据；请稍后重试",
  );
}
