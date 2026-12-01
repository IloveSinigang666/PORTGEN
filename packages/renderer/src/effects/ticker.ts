/**
 * One rAF loop for every canvas effect (plan §10.2).
 *
 * Pauses the whole loop when the tab is hidden; individual subscribers are
 * paused by their own IntersectionObserver. `eco` quality runs at 30fps.
 */

export interface TickerSubscription {
  tick: (time: number) => void;
}

const subscribers = new Set<TickerSubscription>();
let running = false;
let rafId = 0;
let lastFrame = 0;
let minFrameMs = 0;

function loop(now: number): void {
  if (minFrameMs > 0 && now - lastFrame < minFrameMs) {
    rafId = window.requestAnimationFrame(loop);
    return;
  }
  lastFrame = now;

  for (const subscription of subscribers) {
    try {
      subscription.tick(now);
    } catch {
      // A broken effect must never take the page down with it.
      subscribers.delete(subscription);
    }
  }

  if (subscribers.size > 0) {
    rafId = window.requestAnimationFrame(loop);
  } else {
    running = false;
  }
}

function start(): void {
  if (running) return;
  running = true;
  rafId = window.requestAnimationFrame(loop);
}

export function subscribe(
  tick: (time: number) => void,
  quality: "full" | "eco",
): () => void {
  minFrameMs = quality === "eco" ? 33 : 0;
  const subscription: TickerSubscription = { tick };
  subscribers.add(subscription);
  start();

  return () => {
    subscribers.delete(subscription);
    if (subscribers.size === 0 && running) {
      window.cancelAnimationFrame(rafId);
      running = false;
    }
  };
}

// Tab hidden → stop the loop entirely.
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      if (running) {
        window.cancelAnimationFrame(rafId);
        running = false;
      }
    } else if (subscribers.size > 0) {
      start();
    }
  });
}
