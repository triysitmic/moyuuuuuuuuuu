import type { TrendItem } from "@/lib/sources/types";

interface Entry {
  items: TrendItem[];
  expiresAt: number;
}

/**
 * In-memory TTL cache with in-flight request deduplication per key.
 */
export class TtlCache {
  private readonly store = new Map<string, Entry>();
  private readonly inflight = new Map<string, Promise<TrendItem[]>>();

  getIfValid(key: string, now = Date.now()): TrendItem[] | null {
    const e = this.store.get(key);
    if (!e || now >= e.expiresAt) {
      return null;
    }
    return e.items;
  }

  set(key: string, items: TrendItem[], ttlMs: number, now = Date.now()): void {
    this.store.set(key, { items, expiresAt: now + ttlMs });
  }

  invalidate(key: string): void {
    this.store.delete(key);
  }

  /**
   * Ensures at most one concurrent fetch per key; caches successful result.
   */
  async getOrCompute(
    key: string,
    ttlMs: number,
    factory: () => Promise<TrendItem[]>,
    now = Date.now(),
  ): Promise<TrendItem[]> {
    const hit = this.getIfValid(key, now);
    if (hit) {
      return hit;
    }

    const existing = this.inflight.get(key);
    if (existing) {
      return existing;
    }

    const promise = (async () => {
      try {
        const items = await factory();
        this.set(key, items, ttlMs, Date.now());
        return items;
      } finally {
        this.inflight.delete(key);
      }
    })();

    this.inflight.set(key, promise);
    return promise;
  }
}
