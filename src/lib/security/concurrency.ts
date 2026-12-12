// Small in-process concurrency guards for expensive operations (AI calls,
// long-lived SSE streams). These complement distributed rate limits: they stop
// a burst from exhausting the event loop or the upstream provider even when the
// per-user rate limit allows the request.

export class ConcurrencyLimiter {
  private active = 0

  constructor(private readonly max: number) {}

  tryAcquire(): (() => void) | null {
    if (this.active >= this.max) return null
    this.active += 1
    let released = false
    return () => {
      if (released) return
      released = true
      this.active = Math.max(0, this.active - 1)
    }
  }

  get inFlight(): number {
    return this.active
  }
}

export class KeyedConcurrencyLimiter {
  private readonly active = new Map<string, number>()
  private total = 0

  constructor(
    private readonly maxPerKey: number,
    private readonly maxTotal: number,
  ) {}

  tryAcquire(key: string): (() => void) | null {
    const current = this.active.get(key) ?? 0
    if (this.total >= this.maxTotal || current >= this.maxPerKey) return null

    this.active.set(key, current + 1)
    this.total += 1
    let released = false
    return () => {
      if (released) return
      released = true
      const next = (this.active.get(key) ?? 1) - 1
      if (next <= 0) this.active.delete(key)
      else this.active.set(key, next)
      this.total = Math.max(0, this.total - 1)
    }
  }
}
