import { useEffect } from 'react';

export interface SmoothScrollOptions {
  /** Scrollable element ref; omit to smoothly scroll `window`. */
  targetRef?: React.RefObject<HTMLElement | null>;
  /** Enables smooth wheel inertia (default: true). */
  enabled?: boolean;
  /** Exponential damping rate in 1/s (higher = snappier, lower = floatier; default: 8.5). */
  damping?: number;
  /** Multiplier applied to incoming wheel deltas (default: 1). */
  wheelMultiplier?: number;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

function hasScrollableAncestor(
  target: EventTarget | null,
  boundary: HTMLElement | null,
  deltaY: number
): boolean {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== boundary) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    const isScrollable =
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 1;

    if (isScrollable) {
      if (deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1) {
        return true;
      }
      if (deltaY < 0 && node.scrollTop > 1) {
        return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

function normalizeWheelDelta(e: WheelEvent, viewportHeight: number): number {
  if (e.deltaMode === 1) return e.deltaY * 16;
  if (e.deltaMode === 2) return e.deltaY * viewportHeight;
  return e.deltaY;
}

/**
 * Lenis-style frame-rate-independent smooth inertia scrolling for wheel and
 * trackpad input, preserving native scrollTop/window.scrollY so WebGL backdrop
 * refraction updates without frame lag.
 */
export function useSmoothScroll({
  targetRef,
  enabled = true,
  damping = 8.5,
  wheelMultiplier = 1,
}: SmoothScrollOptions = {}) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || prefersReducedMotion()) {
      return;
    }

    const isWindowMode = !targetRef;
    const container = targetRef?.current ?? null;
    if (!isWindowMode && !container) return;

    const getScrollY = () =>
      isWindowMode
        ? window.scrollY || document.documentElement.scrollTop || 0
        : container!.scrollTop;

    const getMaxScroll = () =>
      isWindowMode
        ? Math.max(
            0,
            (document.scrollingElement?.scrollHeight ?? document.body.scrollHeight) -
              window.innerHeight
          )
        : Math.max(0, container!.scrollHeight - container!.clientHeight);

    const getViewportHeight = () =>
      isWindowMode ? window.innerHeight : container!.clientHeight;

    const setScrollY = (y: number) => {
      if (isWindowMode) {
        window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
      } else {
        container!.scrollTop = y;
      }
    };

    let currentY = getScrollY();
    let targetY = currentY;
    let lastWrittenY = currentY;
    let rafId = 0;
    let lastTime = 0;

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const maxScroll = getMaxScroll();
      targetY = Math.max(0, Math.min(maxScroll, targetY));

      const factor = 1 - Math.exp(-damping * dt);
      currentY += (targetY - currentY) * factor;

      const settled = Math.abs(targetY - currentY) < 0.35;
      if (settled) {
        currentY = targetY;
      }

      lastWrittenY = currentY;
      setScrollY(currentY);

      if (!settled) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (rafId) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      if (Math.abs(e.deltaY) < 0.01) return;

      const delta = normalizeWheelDelta(e, getViewportHeight()) * wheelMultiplier;
      if (hasScrollableAncestor(e.target, container, delta)) return;

      const maxScroll = getMaxScroll();
      if (maxScroll <= 0) return;

      // Sync with actual scroll position when starting from rest
      if (!rafId) {
        currentY = getScrollY();
        targetY = currentY;
      }

      const nextTarget = Math.max(0, Math.min(maxScroll, targetY + delta));
      const atBoundary =
        Math.abs(nextTarget - targetY) < 0.01 &&
        Math.abs(currentY - targetY) < 0.5;

      // Let outer page scroll naturally when already resting at top/bottom edge
      if (atBoundary) return;

      e.preventDefault();
      targetY = nextTarget;
      startLoop();
    };

    const handleNativeScroll = () => {
      const actualY = getScrollY();
      // If scroll changed externally (scrollbar drag, keyboard, touch, preset reset),
      // sync smoothly instead of fighting the user.
      if (Math.abs(actualY - lastWrittenY) > 2) {
        currentY = actualY;
        targetY = actualY;
        lastWrittenY = actualY;
        stopLoop();
      }
    };

    const wheelTarget: Window | HTMLElement = isWindowMode ? window : container!;
    const scrollTarget: Window | HTMLElement = isWindowMode ? window : container!;

    wheelTarget.addEventListener('wheel', handleWheel as EventListener, {
      passive: false,
    });
    scrollTarget.addEventListener('scroll', handleNativeScroll, {
      passive: true,
    });

    return () => {
      stopLoop();
      wheelTarget.removeEventListener('wheel', handleWheel as EventListener);
      scrollTarget.removeEventListener('scroll', handleNativeScroll);
    };
  }, [targetRef, enabled, damping, wheelMultiplier]);
}
