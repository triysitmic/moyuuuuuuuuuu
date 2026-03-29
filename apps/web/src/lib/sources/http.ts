import { SourceFetchError } from "@/lib/sources/types";

/** Honest UA for local aggregator (NFR-005). */
export const SOURCE_HTTP_UA =
  "MoyuTrendsAggregator/0.1 (+local dev; respects robots & rate limits)";

const DEFAULT_TIMEOUT_MS = 15_000;

/** Browser-like headers for sources that reject generic clients (Weibo/Bilibili). */
export const BROWSER_HEADERS: HeadersInit = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
  Accept: "application/json,text/plain,*/*",
};

export async function sourceFetchText(
  url: string,
  init: RequestInit & { timeoutMs?: number } = {},
): Promise<string> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, signal: outer, ...rest } = init;
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...rest,
      signal: outer ?? ac.signal,
      cache: "no-store",
    });
    if (!res.ok) {
      throw new SourceFetchError("HTTP", `HTTP ${res.status} ${res.statusText}`);
    }
    return await res.text();
  } catch (e) {
    if (e instanceof SourceFetchError) throw e;
    if (e instanceof Error && e.name === "AbortError") {
      throw new SourceFetchError("TIMEOUT", "请求超时");
    }
    throw new SourceFetchError("NETWORK", e instanceof Error ? e.message : "网络错误");
  } finally {
    clearTimeout(t);
  }
}

export async function sourceFetchJson<T>(url: string, init?: RequestInit & { timeoutMs?: number }): Promise<T> {
  const text = await sourceFetchText(url, init);
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new SourceFetchError("JSON", "响应不是合法 JSON");
  }
}
