import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { PerSourceRateLimiter } from "@/lib/ratelimit/per-source";

describe("PerSourceRateLimiter", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("enforces minimum spacing after success", () => {
    const l = new PerSourceRateLimiter();
    const t0 = 10_000_000;
    vi.setSystemTime(t0);
    expect(l.canAttempt("s", 1000).ok).toBe(true);
    l.recordSuccess("s", 1000);
    vi.setSystemTime(t0 + 500);
    const gate = l.canAttempt("s", 1000);
    expect(gate.ok).toBe(false);
    if (!gate.ok) {
      expect(gate.retryAfterMs).toBe(500);
    }
    vi.setSystemTime(t0 + 1000);
    expect(l.canAttempt("s", 1000).ok).toBe(true);
  });

  it("applies exponential backoff after failures", () => {
    const l = new PerSourceRateLimiter();
    const t0 = 20_000_000;
    const min = 1000;
    vi.setSystemTime(t0);
    expect(l.canAttempt("src", min).ok).toBe(true);
    l.recordFailure("src", min);
    // failures=1 → backoff = max(1000, 1000*2^1) = 2000
    vi.setSystemTime(t0 + 1999);
    expect(l.canAttempt("src", min).ok).toBe(false);
    vi.setSystemTime(t0 + 2000);
    expect(l.canAttempt("src", min).ok).toBe(true);
  });

  it("exposes next allowed time after scheduling", () => {
    const l = new PerSourceRateLimiter();
    const t0 = 30_000_000;
    vi.setSystemTime(t0);
    l.recordSuccess("x", 5000);
    const iso = l.getNextAllowedAtIso("x");
    expect(iso).toBeTruthy();
    expect(new Date(iso!).getTime()).toBe(t0 + 5000);
  });
});
