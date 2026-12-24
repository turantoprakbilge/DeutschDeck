/**
 * Coalesced streaming paint scheduler:
 * - Immediate (0 ms) flush for the very first non-empty update
 * - ~35 ms throttled updates aligned to requestAnimationFrame thereafter
 * - Explicit flush() to guarantee the final chunk is always painted on completion
 */
export interface StreamScheduler {
  schedule: () => void;
  flush: () => void;
  cancel: () => void;
  reset: () => void;
}

export function createStreamScheduler(
  onPaint: () => void,
  intervalMs = 35,
): StreamScheduler {
  let firstPainted = false;
  let lastPaintAt = 0;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let rafId: number | null = null;
  let dirty = false;

  const now = (): number =>
    typeof performance !== "undefined" && typeof performance.now === "function"
      ? performance.now()
      : Date.now();

  const clearTimers = () => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    if (rafId !== null) {
      if (typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(rafId);
      }
      rafId = null;
    }
  };

  const paintNow = () => {
    clearTimers();
    dirty = false;
    firstPainted = true;
    lastPaintAt = now();
    onPaint();
  };

  const queueRaf = () => {
    if (typeof requestAnimationFrame === "function") {
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (dirty) paintNow();
      });
    } else {
      paintNow();
    }
  };

  return {
    schedule() {
      dirty = true;
      if (!firstPainted) {
        paintNow();
        return;
      }
      const elapsed = now() - lastPaintAt;
      const wait = Math.max(0, intervalMs - elapsed);
      if (wait === 0) {
        if (timeoutId !== null) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
        if (rafId === null) queueRaf();
        return;
      }
      if (timeoutId === null && rafId === null) {
        timeoutId = setTimeout(() => {
          timeoutId = null;
          if (dirty) queueRaf();
        }, wait);
      }
    },

    flush() {
      if (dirty || timeoutId !== null || rafId !== null) {
        paintNow();
      }
    },

    cancel() {
      clearTimers();
      dirty = false;
    },

    reset() {
      clearTimers();
      dirty = false;
      firstPainted = false;
      lastPaintAt = 0;
    },
  };
}
