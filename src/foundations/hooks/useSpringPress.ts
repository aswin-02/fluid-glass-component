import { useCallback, useEffect, useRef } from 'react';

export interface SpringPressOptions {
  elementRef: React.RefObject<HTMLElement | null>;
  hoverEnabled: boolean;
  clickEnabled: boolean;
  isHovered: boolean;
  onSpringFrame?: (pressValue: number) => void;
}

// Rates in seconds⁻¹. The press settles without overshoot, while release
// has one visible rebound. Integrate exactly so dropped frames don't slow it.
const PRESS_RATE = 46;
const RELEASE_DECAY = 16;
const RELEASE_FREQUENCY = 26;

function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function useSpringPress({
  elementRef,
  hoverEnabled,
  clickEnabled,
  isHovered,
  onSpringFrame,
}: SpringPressOptions) {
  const pressRef = useRef(0);
  const velocityRef = useRef(0);
  const targetRef = useRef(0);
  const hoverScaleRef = useRef(1);
  const rafRef = useRef(0);
  const lastTimeRef = useRef(0);

  const onFrameRef = useRef(onSpringFrame);
  onFrameRef.current = onSpringFrame;

  const hoverTargetRef = useRef(false);
  hoverTargetRef.current = hoverEnabled && isHovered;

  const applyScale = useCallback(() => {
    const el = elementRef.current;
    if (!el) return;
    const x = pressRef.current;
    const hoverBase = hoverScaleRef.current;
    const scaleX = hoverBase - x * 0.095;
    const scaleY = hoverBase - x * 0.125;
    el.style.setProperty('--fg-scale-x', scaleX.toFixed(4));
    el.style.setProperty('--fg-scale-y', scaleY.toFixed(4));
  }, [elementRef]);

  const startLoop = useCallback(() => {
    if (rafRef.current) return;
    lastTimeRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.max(0, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = Math.max(now, lastTimeRef.current);

      const target = targetRef.current;
      const x = pressRef.current - target;
      const v = velocityRef.current;
      if (target === 1) {
        // Critically damped press.
        const decay = Math.exp(-PRESS_RATE * dt);
        const travel = (v + PRESS_RATE * x) * dt;
        pressRef.current = target + (x + travel) * decay;
        velocityRef.current = (v - PRESS_RATE * travel) * decay;
      } else if (x !== 0 || v !== 0) {
        // Underdamped release, evaluated at the actual frame timestamp.
        const decay = Math.exp(-RELEASE_DECAY * dt);
        const angle = RELEASE_FREQUENCY * dt;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const amplitude = (v + RELEASE_DECAY * x) / RELEASE_FREQUENCY;
        const next = (x * cos + amplitude * sin) * decay;
        pressRef.current = next;
        velocityRef.current =
          RELEASE_FREQUENCY * (amplitude * cos - x * sin) * decay -
          RELEASE_DECAY * next;
      }

      const targetHover = hoverTargetRef.current ? 1.028 : 1.0;
      hoverScaleRef.current +=
        (targetHover - hoverScaleRef.current) * (1 - Math.exp(-15 * dt));

      const springSettled =
        Math.abs(pressRef.current - target) < 0.004 &&
        Math.abs(velocityRef.current) < 0.15;
      const hoverSettled = Math.abs(targetHover - hoverScaleRef.current) < 0.0008;
      if (springSettled) {
        pressRef.current = target;
        velocityRef.current = 0;
      }
      if (hoverSettled) hoverScaleRef.current = targetHover;
      applyScale();
      onFrameRef.current?.(pressRef.current);
      rafRef.current = springSettled && hoverSettled ? 0 : requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [applyScale]);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    if (!clickEnabled || reduced) {
      pressRef.current = 0;
      velocityRef.current = 0;
      targetRef.current = 0;
    }
    if (!hoverEnabled || reduced) hoverScaleRef.current = 1;
    applyScale();
    if (reduced || (!hoverEnabled && !clickEnabled)) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    } else if (hoverEnabled) {
      startLoop();
    }
  }, [hoverEnabled, clickEnabled, isHovered, applyScale, startLoop]);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, []);

  const triggerPress = useCallback(() => {
    if (!clickEnabled || prefersReducedMotion()) return;

    // Give feedback in the input event, including taps shorter than one frame.
    pressRef.current = Math.max(0.4, pressRef.current);
    targetRef.current = 1;
    velocityRef.current = 24 * (1 - pressRef.current);
    lastTimeRef.current = performance.now();
    applyScale();
    onFrameRef.current?.(pressRef.current);
    startLoop();
  }, [clickEnabled, applyScale, startLoop]);

  const triggerRelease = useCallback(
    (bounceOnQuickTap = true) => {
      if (!clickEnabled || targetRef.current === 0) return;
      targetRef.current = 0;
      velocityRef.current = bounceOnQuickTap ? -10 : 0;
      lastTimeRef.current = performance.now();
      startLoop();
    },
    [clickEnabled, startLoop]
  );

  return {
    pressRef,
    triggerPress,
    triggerRelease,
  };
}
