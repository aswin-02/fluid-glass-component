import { useLayoutEffect, useRef } from 'react';

// Keep the committed values immediate. Only the pills and fill interpolate, so
// animation frames never emit input events or rerender the surrounding form.
export function useSliderMotion(
  percent: number,
  vertical: boolean,
  disabled: boolean,
  lowerPercent = 0
) {
  const thumbRef = useRef<HTMLDivElement>(null);
  const lowerThumbRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const displayed = useRef({ lower: lowerPercent, upper: percent });
  const dragging = useRef(false);

  useLayoutEffect(() => {
    const thumb = thumbRef.current;
    const lowerThumb = lowerThumbRef.current;
    const fill = fillRef.current;
    if (!thumb || !fill) return;

    const positionProperty = vertical ? 'bottom' : 'left';
    const lengthProperty = vertical ? 'height' : 'width';
    const paintThumb = (element: HTMLDivElement, position: number, stretch: number) => {
      element.style[positionProperty] = position + '%';
      // Change aspect ratio while keeping the lens area constant.
      const along = 1 + stretch;
      const across = 1 / along;
      const scale = vertical ? across + ' ' + along : along + ' ' + across;
      element.style.setProperty('--fg-slider-scale', scale);
    };
    const paint = (lower: number, upper: number, lowerStretch = 0, upperStretch = 0) => {
      displayed.current = { lower, upper };
      paintThumb(thumb, upper, upperStretch);
      if (lowerThumb) {
        paintThumb(lowerThumb, lower, lowerStretch);
        fill.style[positionProperty] = lower + '%';
      }
      fill.style[lengthProperty] = Math.max(0, upper - lower) + '%';
    };

    const start = displayed.current;
    const lowerDistance = lowerPercent - start.lower;
    const upperDistance = percent - start.upper;
    const lowerStrength = Math.min(1, Math.abs(lowerDistance) / 30);
    const upperStrength = Math.min(1, Math.abs(upperDistance) / 30);
    const strength = Math.max(lowerStrength, upperStrength);
    if (!strength || disabled || dragging.current ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      paint(lowerPercent, percent);
      return;
    }

    const duration = 220 + 200 * strength;
    let started: number | undefined;
    let frame: number;
    const tick = (now: number) => {
      started ??= now;
      const t = (now - started) / duration;
      if (t >= 1) {
        paint(lowerPercent, percent);
        return;
      }
      // Use the same progress for both endpoints so the thumbs stay ordered.
      const progress = 1 - (1 - t) ** 4;
      const stretch = 0.38 * Math.sin(3 * Math.PI * t) * (1 - t) ** 2;
      paint(
        start.lower + lowerDistance * progress,
        start.upper + upperDistance * progress,
        stretch * lowerStrength,
        stretch * upperStrength
      );
      frame = requestAnimationFrame(tick);
    };

    paint(start.lower, start.upper);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [percent, vertical, disabled, lowerPercent]);

  return { thumbRef, lowerThumbRef, fillRef, dragging };
}
