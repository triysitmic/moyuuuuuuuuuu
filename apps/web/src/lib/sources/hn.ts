import type { TrendItem } from "@/lib/sources/types";

const HN_ITEM = "https://hacker-news.firebaseio.com/v0/item";
const HN_TOP = "https://hacker-news.firebaseio.com/v0/topstories.json";
const CONCURRENCY = 5;

interface HnItem {
  id: number;
  type?: string;
  title?: string;
  url?: string;
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Hacker News API ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/**
 * FR-013 — 官方 Firebase JSON API。
 */
export async function fetchHackerNewsTop(): Promise<TrendItem[]> {
  const ids = await fetchJson<number[]>(HN_TOP);
  const take = ids.slice(0, 20);
  const out: TrendItem[] = [];

  for (let i = 0; i < take.length; i += CONCURRENCY) {
    const batch = take.slice(i, i + CONCURRENCY);
    const rows = await Promise.all(
      batch.map(async (id, j) => {
        const rank = i + j + 1;
        const item = await fetchJson<HnItem | null>(`${HN_ITEM}/${id}.json`);
        if (!item || item.type === "job" || !item.title) {
          return null;
        }
        const url =
          item.url && item.url.startsWith("http")
            ? item.url
            : `https://news.ycombinator.com/item?id=${id}`;
        const row: TrendItem = {
          id: String(id),
          title: item.title,
          url,
          rank,
          heat: null,
          publishedAt: null,
        };
        return row;
      }),
    );
    for (const r of rows) {
      if (r) out.push(r);
    }
  }

  return out;
}
