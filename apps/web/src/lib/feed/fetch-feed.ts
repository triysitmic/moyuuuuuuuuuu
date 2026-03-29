import { TtlCache } from "@/lib/cache/ttl-cache";
import { PerSourceRateLimiter } from "@/lib/ratelimit/per-source";
import { SOURCE_REGISTRY, getSourceConfig } from "@/lib/sources/registry";
import {
  assertTrendItem,
  type BlockState,
  type FeedResponse,
  SourceFetchError,
} from "@/lib/sources/types";

const cache = new TtlCache();
const limiter = new PerSourceRateLimiter();

export function getFeedCache(): TtlCache {
  return cache;
}

export function getRateLimiter(): PerSourceRateLimiter {
  return limiter;
}

function normalizeItems(raw: unknown[]): import("@/lib/sources/types").TrendItem[] {
  const out: import("@/lib/sources/types").TrendItem[] = [];
  for (const r of raw) {
    try {
      out.push(assertTrendItem(r));
    } catch {
      /* skip invalid */
    }
  }
  return out;
}

function note(cfg: (typeof SOURCE_REGISTRY)[number]): string | undefined {
  return cfg.dataSourceNote;
}

async function fetchOneBlock(
  cfg: (typeof SOURCE_REGISTRY)[number],
  forceRefresh: boolean,
): Promise<BlockState> {
  const base: BlockState = {
    sourceId: cfg.id,
    displayName: cfg.displayName,
    status: "loading",
    items: [],
    dataSourceNote: note(cfg) ?? null,
  };

  if (!cfg.enabled) {
    return {
      ...base,
      status: "empty",
      errorMessage: "该来源已禁用",
      refreshedAt: new Date().toISOString(),
    };
  }

  const cached = cache.getIfValid(cfg.id);
  if (!forceRefresh && cached !== null) {
    return {
      ...base,
      status: cached.length ? "ok" : "empty",
      items: cached,
      refreshedAt: new Date().toISOString(),
    };
  }

  if (forceRefresh) {
    cache.invalidate(cfg.id);
  }

  const gate = limiter.canAttempt(cfg.id, cfg.minIntervalMs);
  if (!gate.ok) {
    if (cached && cached.length) {
      return {
        ...base,
        status: "ok",
        items: cached,
        refreshedAt: new Date().toISOString(),
        nextAllowedAt: new Date(Date.now() + gate.retryAfterMs).toISOString(),
      };
    }
    return {
      ...base,
      status: "error",
      errorMessage: `请求过于频繁，请约 ${Math.ceil(gate.retryAfterMs / 1000)} 秒后再试`,
      nextAllowedAt: new Date(Date.now() + gate.retryAfterMs).toISOString(),
    };
  }

  try {
    const items = await cache.getOrCompute(cfg.id, cfg.cacheTtlMs, async () => {
      const raw = await cfg.fetchItems();
      return normalizeItems(raw as unknown[]);
    });
    limiter.recordSuccess(cfg.id, cfg.minIntervalMs);
    return {
      ...base,
      status: items.length ? "ok" : "empty",
      items,
      refreshedAt: new Date().toISOString(),
    };
  } catch (e) {
    limiter.recordFailure(cfg.id, cfg.minIntervalMs);
    const msg =
      e instanceof SourceFetchError
        ? e.message
        : e instanceof Error
          ? e.message
          : "拉取失败";
    return {
      ...base,
      status: "error",
      errorMessage: msg,
      refreshedAt: new Date().toISOString(),
    };
  }
}

export async function buildFeedResponse(forceRefresh: boolean): Promise<FeedResponse> {
  const blocks = await Promise.all(
    SOURCE_REGISTRY.map((cfg) => fetchOneBlock(cfg, forceRefresh)),
  );
  return {
    generatedAt: new Date().toISOString(),
    blocks,
  };
}

export async function buildSingleBlockResponse(
  sourceId: string,
  forceRefresh: boolean,
): Promise<BlockState | null> {
  const cfg = getSourceConfig(sourceId);
  if (!cfg) return null;
  return fetchOneBlock(cfg, forceRefresh);
}
