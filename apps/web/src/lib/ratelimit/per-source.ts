const DEFAULT_MAX_BACKOFF_MS = 5 * 60 * 1000;

interface SourceState {
  consecutiveFailures: number;
  /** Earliest time a new fetch may start */
  nextAllowedAt: number;
  lastSuccessAt: number;
}

/**
 * Per-source rate limiting: minimum spacing + exponential backoff after failures.
 */
export class PerSourceRateLimiter {
  private readonly states = new Map<string, SourceState>();

  canAttempt(sourceId: string, minIntervalMs: number, now = Date.now()): { ok: true } | { ok: false; retryAfterMs: number } {
    const s = this.states.get(sourceId) ?? {
      consecutiveFailures: 0,
      nextAllowedAt: 0,
      lastSuccessAt: 0,
    };
    if (now < s.nextAllowedAt) {
      return { ok: false, retryAfterMs: s.nextAllowedAt - now };
    }
    return { ok: true };
  }

  recordSuccess(sourceId: string, minIntervalMs: number, now = Date.now()): void {
    const prev = this.states.get(sourceId);
    this.states.set(sourceId, {
      consecutiveFailures: 0,
      lastSuccessAt: now,
      nextAllowedAt: now + minIntervalMs,
    });
    void prev;
  }

  recordFailure(sourceId: string, minIntervalMs: number, now = Date.now()): void {
    const prev = this.states.get(sourceId) ?? {
      consecutiveFailures: 0,
      nextAllowedAt: 0,
      lastSuccessAt: 0,
    };
    const failures = prev.consecutiveFailures + 1;
    const backoff = Math.min(
      DEFAULT_MAX_BACKOFF_MS,
      Math.max(minIntervalMs, minIntervalMs * 2 ** failures),
    );
    this.states.set(sourceId, {
      consecutiveFailures: failures,
      lastSuccessAt: prev.lastSuccessAt,
      nextAllowedAt: now + backoff,
    });
  }

  getNextAllowedAtIso(sourceId: string): string | null {
    const s = this.states.get(sourceId);
    if (!s) return null;
    return new Date(s.nextAllowedAt).toISOString();
  }
}
