/**
 * Domain types aligned with kitty-specs data-model + OpenAPI BlockState.
 */

export type BlockStatus = "idle" | "loading" | "ok" | "error" | "empty";

export interface TrendItem {
  id: string;
  title: string;
  url: string;
  rank?: number | null;
  heat?: string | null;
  publishedAt?: string | null;
}

export interface BlockState {
  sourceId: string;
  displayName: string;
  status: BlockStatus;
  items: TrendItem[];
  errorMessage?: string | null;
  refreshedAt?: string | null;
  nextAllowedAt?: string | null;
  dataSourceNote?: string | null;
}

export interface FeedResponse {
  generatedAt: string;
  blocks: BlockState[];
}

export interface SourceConfig {
  id: string;
  displayName: string;
  enabled: boolean;
  minIntervalMs: number;
  cacheTtlMs: number;
  /** 说明数据来源（如 GitHub 与网页 Trending 差异） */
  dataSourceNote?: string;
  fetchItems: () => Promise<TrendItem[]>;
}

export class SourceFetchError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "SourceFetchError";
    this.code = code;
  }
}

export function assertTrendItem(raw: unknown): TrendItem {
  if (!raw || typeof raw !== "object") {
    throw new SourceFetchError("INVALID", "条目格式无效");
  }
  const o = raw as Record<string, unknown>;
  const title = o.title;
  const url = o.url;
  if (typeof title !== "string" || title.trim() === "") {
    throw new SourceFetchError("INVALID", "标题不能为空");
  }
  if (typeof url !== "string" || url.trim() === "") {
    throw new SourceFetchError("INVALID", "链接无效");
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new SourceFetchError("INVALID", "链接不是合法 URL");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new SourceFetchError("INVALID", "仅允许 http/https 链接");
  }
  const id = typeof o.id === "string" && o.id ? o.id : hashString(`${url}:${title}`);
  return {
    id,
    title: title.trim(),
    url: url.trim(),
    rank: typeof o.rank === "number" ? o.rank : null,
    heat: typeof o.heat === "string" ? o.heat : null,
    publishedAt: typeof o.publishedAt === "string" ? o.publishedAt : null,
  };
}

function hashString(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  }
  return `h${(h >>> 0).toString(16)}`;
}
