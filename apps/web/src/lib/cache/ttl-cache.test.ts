import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { TtlCache } from "@/lib/cache/ttl-cache";
import type { TrendItem } from "@/lib/sources/types";

function ti(id: string): TrendItem {
  return { id, title: "t", url: "https://example.com/x" };
}

describe("TtlCache", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns cached entries before TTL expires", async () => {
    const c = new TtlCache();
    const t0 = 1_700_000_000_000;
    vi.setSystemTime(t0);
    await c.getOrCompute("k", 10_000, async () => [ti("1")]);
    vi.setSystemTime(t0 + 5_000);
    const hit = c.getIfValid("k");
    expect(hit).not.toBeNull();
    expect(hit!.map((x) => x.id)).toEqual(["1"]);
  });

  it("drops cache after TTL", async () => {
    const c = new TtlCache();
    const t0 = 2_000_000_000_000;
    vi.setSystemTime(t0);
    await c.getOrCompute("k", 1000, async () => [ti("1")]);
    vi.setSystemTime(t0 + 1001);
    expect(c.getIfValid("k")).toBeNull();
  });

  it("deduplicates concurrent getOrCompute for the same key", async () => {
    const c = new TtlCache();
    let factoryCalls = 0;
    const factory = () =>
      new Promise<TrendItem[]>((resolve) => {
        setTimeout(() => {
          factoryCalls += 1;
          resolve([ti("a")]);
        }, 50);
      });

    const p1 = c.getOrCompute("x", 5000, factory);
    const p2 = c.getOrCompute("x", 5000, factory);
    await vi.advanceTimersByTimeAsync(50);
    const [a, b] = await Promise.all([p1, p2]);
    expect(factoryCalls).toBe(1);
    expect(a).toEqual(b);
  });

  it("invalidate removes cache entry", async () => {
    const c = new TtlCache();
    const t0 = 3_000_000_000_000;
    vi.setSystemTime(t0);
    await c.getOrCompute("k", 60_000, async () => [ti("z")]);
    c.invalidate("k");
    expect(c.getIfValid("k")).toBeNull();
  });
});
