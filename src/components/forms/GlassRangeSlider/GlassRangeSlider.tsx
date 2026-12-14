import { forwardRef, useCallback, useId, useRef, useState } from 'react';
import { GlassLens, GlassSurface } from '../../../foundations';
import { clampAndSnap } from '../shared/sliderMath';
import { useControllableState } from '../shared/useControllableState';
import { useSliderMotion } from '../shared/useSliderMotion';
import type { GlassRangeSliderProps, GlassRangeValue } from './types';
import '../GlassSlider/GlassSlider.css';
import './GlassRangeSlider.css';

function snapWithinRange(
  value: number,
  min: number,
  max: number,
  step: number,
  lower: number,
  upper: number
): number {
  // Round both bounds inward on the same step grid, anchored at the slider minimum.
  const firstStep = Math.ceil((lower - min) / step - 1e-9);
  const lastStep = Math.floor((upper - min) / step + 1e-9);
  const first = min + firstStep * step >= max
    ? max
    : clampAndSnap(min + firstStep * step, min, max, step);
  const last = upper === max ? max : clampAndSnap(min + lastStep * step, min, max, step);
  const snapped = value >= max ? max : clampAndSnap(value, min, max, step);
  return Math.min(last, Math.max(first, snapped));
}

function normalizeRange(
  range: GlassRangeValue, min: number, max: number, step: number, distance: number
): GlassRangeValue {
  const low = snapWithinRange(range[0], min, max, step, min, max - distance);
  const high = snapWithinRange(range[1], min, max, step, low + distance, max);
  return [low, high];
}

/**
 * Dual-thumb Fluid Glass range slider with independent GlassLens handles,
 * minimum distance constraint, and full keyboard/pointer support.
 */
export const GlassRangeSlider = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  GlassRangeSliderProps
>(function GlassRangeSlider(
  {
    value: controlledValue,
    defaultValue = [25, 75],
    min = 0,
    max = 100,
    step = 1,
    minDistance = 0,
    onChange,
    onChangeCommit,
    size = 'md',
    orientation = 'horizontal',
    disabled = false,
    label,
    showValue = false,
    formatValue,
    fillColor,
    thumbVariant = 'clear',
    variant = 'dark',
    mode,
    backdropSrc,
    radius = 'pill',
    blur,
    refraction,
    dispersion,
    specular,
    magnification,
    tintColor,
    tintOpacity,
    hoverOverlay = false,
    clickAnimation = false,
    minAriaLabel = 'Minimum',
    maxAriaLabel = 'Maximum',
    name,
    className = '',
    style,
    ...rest
  },
  ref
) {
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max >= safeMin ? max : safeMin;
  const safeStep = step > 0 && Number.isFinite(step) ? step : 1;
  const span = safeMax - safeMin;
  const isVertical = orientation === 'vertical';
  const safeDistance = Number.isFinite(minDistance) ? Math.max(0, Math.min(span, minDistance)) : 0;

  const [rawRange, setRawRange] = useControllableState<GlassRangeValue>({
    value: controlledValue,
    defaultValue: () => normalizeRange(defaultValue, safeMin, safeMax, safeStep, safeDistance),
  });
  const currentRange = normalizeRange(rawRange, safeMin, safeMax, safeStep, safeDistance);

  const [activeThumb, setActiveThumb] = useState<0 | 1 | null>(null);
  const dragRef = useRef<{ index: 0 | 1; pointerId: number; offset: number } | null>(null);
  const dragChangedRef = useRef(false);
  const lastEmittedRef = useRef<GlassRangeValue>(currentRange);

  const trackRef = useRef<HTMLElement | null>(null);
  const autoId = useId();
  const labelId = `${autoId}-label`;

  const lowPct = span > 0 ? ((currentRange[0] - safeMin) / span) * 100 : 0;
  const highPct = span > 0 ? ((currentRange[1] - safeMin) / span) * 100 : 0;
  const { thumbRef, lowerThumbRef, fillRef, dragging } = useSliderMotion(
    highPct, isVertical, disabled, lowPct
  );
  const thumbRefs = [lowerThumbRef, thumbRef] as const;

  const emitRange = useCallback(
    (next: GlassRangeValue, baseline: GlassRangeValue) => {
      if (next[0] === baseline[0] && next[1] === baseline[1]) return false;
      lastEmittedRef.current = next;
      setRawRange(next);
      onChange?.(next);
      return true;
    },
    [onChange, setRawRange]
  );

  const valueFromPoint = useCallback(
    (clientX: number, clientY: number): number => {
      const el = trackRef.current;
      if (!el || span <= 0 || !Number.isFinite(clientX) || !Number.isFinite(clientY)) {
        return safeMin;
      }
      const rect = el.getBoundingClientRect();
      if ((isVertical && rect.height <= 0) || (!isVertical && rect.width <= 0)) {
        return safeMin;
      }
      const ratio = isVertical
        ? 1 - (clientY - rect.top) / rect.height
        : (clientX - rect.left) / rect.width;
      const clamped = Math.min(1, Math.max(0, ratio));
      return safeMin + clamped * span;
    },
    [isVertical, safeMin, span]
  );

  const applyThumbUpdate = useCallback(
    (index: 0 | 1, targetValue: number, baseline: GlassRangeValue): GlassRangeValue => {
      if (index === 0) {
        const nextLow = snapWithinRange(
          targetValue,
          safeMin,
          safeMax,
          safeStep,
          safeMin,
          baseline[1] - safeDistance
        );
        return [nextLow, baseline[1]];
      }
      const nextHigh = snapWithinRange(
        targetValue,
        safeMin,
        safeMax,
        safeStep,
        baseline[0] + safeDistance,
        safeMax
      );
      return [baseline[0], nextHigh];
    },
    [safeDistance, safeMax, safeMin, safeStep]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (disabled || dragRef.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();

    const hitThumb0 = lowerThumbRef.current?.contains(e.target as Node);
    const hitThumb1 = thumbRef.current?.contains(e.target as Node);
    const pointVal = valueFromPoint(e.clientX, e.clientY);

    let index: 0 | 1;
    let offset = 0;
    if (hitThumb0 || hitThumb1) {
      index = hitThumb1 ? 1 : 0;
      const thumbEl = thumbRefs[index].current;
      if (thumbEl) {
        const rect = thumbEl.getBoundingClientRect();
        offset = isVertical
          ? e.clientY - (rect.top + rect.height / 2)
          : e.clientX - (rect.left + rect.width / 2);
      }
    } else {
      const dist0 = Math.abs(pointVal - currentRange[0]);
      const dist1 = Math.abs(pointVal - currentRange[1]);
      if (dist0 === dist1) {
        index = pointVal >= currentRange[1] ? 1 : 0;
      } else {
        index = dist0 < dist1 ? 0 : 1;
      }
    }

    const activeThumbEl = thumbRefs[index].current;
    if (activeThumbEl) {
      activeThumbEl.dataset.pointerFocus = 'true';
      activeThumbEl.focus({ preventScroll: true });
    }
    dragRef.current = { index, pointerId: e.pointerId, offset };
    dragging.current = false;
    dragChangedRef.current = false;
    lastEmittedRef.current = currentRange;
    setActiveThumb(index);
    e.currentTarget.setPointerCapture?.(e.pointerId);

    if (!hitThumb0 && !hitThumb1) {
      const next = applyThumbUpdate(index, pointVal, lastEmittedRef.current);
      if (emitRange(next, lastEmittedRef.current)) {
        dragChangedRef.current = true;
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const active = dragRef.current;
    if (!active || active.pointerId !== e.pointerId || disabled) return;
    dragging.current = true;
    const pointVal = valueFromPoint(
      isVertical ? e.clientX : e.clientX - active.offset,
      isVertical ? e.clientY - active.offset : e.clientY
    );
    const next = applyThumbUpdate(active.index, pointVal, lastEmittedRef.current);
    if (emitRange(next, lastEmittedRef.current)) {
      dragChangedRef.current = true;
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLElement>) => {
    const active = dragRef.current;
    if (!active || active.pointerId !== e.pointerId) return;
    dragRef.current = null;
    dragging.current = false;
    setActiveThumb(null);
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
    if (dragChangedRef.current) {
      dragChangedRef.current = false;
      onChangeCommit?.(lastEmittedRef.current);
    }
  };

  const handleThumbKeyDown = (index: 0 | 1) => (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    delete e.currentTarget.dataset.pointerFocus;
    const pageStep =
      span > 0
        ? Math.max(safeStep, Math.round(span / 10 / safeStep) * safeStep)
        : safeStep;
    const current = currentRange[index];
    let candidate: number | undefined;

    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        candidate = current + safeStep;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        candidate = current - safeStep;
        break;
      case 'PageUp':
        candidate = current + pageStep;
        break;
      case 'PageDown':
        candidate = current - pageStep;
        break;
      case 'Home':
        candidate = index === 0 ? safeMin : currentRange[0] + safeDistance;
        break;
      case 'End':
        candidate = index === 1 ? safeMax : currentRange[1] - safeDistance;
        break;
      default:
        return;
    }

    e.preventDefault();
    const next = applyThumbUpdate(index, candidate, currentRange);
    if (emitRange(next, currentRange)) {
      onChangeCommit?.(next);
    }
  };

  const fmt = formatValue ?? String;
  const fillStyle: React.CSSProperties = {
    ...(isVertical
      ? { bottom: `${lowPct}%`, height: `${Math.max(0, highPct - lowPct)}%` }
      : { left: `${lowPct}%`, width: `${Math.max(0, highPct - lowPct)}%` }),
    ...(fillColor ? { background: fillColor } : undefined),
  };

  return (
    <div
      ref={ref}
      data-dragging={activeThumb !== null ? 'true' : 'false'}
      data-disabled={disabled ? 'true' : 'false'}
      data-orientation={orientation}
      className={[
        'fg-slider',
        'fg-range-slider',
        `fg-slider--${size}`,
        `fg-slider--${orientation}`,
        disabled ? 'fg-slider--disabled' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      {...rest}
    >
      {(label !== undefined || showValue) && (
        <div className="fg-slider__header">
          {label !== undefined && (
            <span id={labelId} className="fg-slider__label">
              {label}
            </span>
          )}
          {showValue && (
            <span className="fg-slider__value">
              {fmt(currentRange[0])} – {fmt(currentRange[1])}
            </span>
          )}
        </div>
      )}

      <div className="fg-slider__control">
        <GlassSurface
          ref={trackRef}
          variant={variant}
          mode={mode}
          backdropSrc={backdropSrc}
          radius={radius}
          blur={blur}
          refraction={refraction}
          dispersion={dispersion}
          specular={specular}
          magnification={magnification}
          tintColor={tintColor}
          tintOpacity={tintOpacity}
          hoverOverlay={hoverOverlay}
          clickAnimation={clickAnimation}
          elevation="sm"
          disabled={disabled}
          className="fg-slider__track"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onLostPointerCapture={finishDrag}
        >
          <span className="fg-slider__rail" aria-hidden="true">
            <span ref={fillRef} className="fg-slider__fill fg-range-slider__fill" style={fillStyle} />
          </span>

          {([0, 1] as const).map((index) => {
            const pct = index === 0 ? lowPct : highPct;
            const val = currentRange[index];
            const thumbDragging = activeThumb === index;
            const thumbLabel = index === 0 ? minAriaLabel : maxAriaLabel;
            const thumbMin = index === 0 ? safeMin : currentRange[0] + safeDistance;
            const thumbMax = index === 1 ? safeMax : currentRange[1] - safeDistance;

            const thumbId = `${autoId}-thumb-${index}`;

            return (
              <div
                key={index}
                id={thumbId}
                ref={thumbRefs[index]}
                role="slider"
                data-active={thumbDragging}
                tabIndex={disabled ? -1 : 0}
                aria-label={thumbLabel}
                aria-labelledby={
                  label !== undefined ? `${labelId} ${thumbId}` : undefined
                }
                aria-valuemin={thumbMin}
                aria-valuemax={thumbMax}
                aria-valuenow={val}
                aria-valuetext={formatValue ? fmt(val) : undefined}
                aria-orientation={orientation}
                aria-disabled={disabled || undefined}
                className={`fg-slider__thumb-pos ${
                  thumbDragging ? 'fg-range-slider__thumb-pos--active' : ''
                }`.trim()}
                style={isVertical ? { bottom: `${pct}%` } : { left: `${pct}%` }}
                onKeyDown={handleThumbKeyDown(index)}
                onBlur={(event) => { delete event.currentTarget.dataset.pointerFocus; }}
              >
                <GlassLens
                  aria-hidden="true"
                  variant={thumbVariant}
                  mode={mode}
                  backdropSrc={backdropSrc}
                  blur={0.18}
                  refraction={thumbDragging ? 1.4 : 1.2}
                  dispersion={0.55}
                  specular={0}
                  highlight={false}
                  magnification={thumbDragging ? 1.3 : 1.18}
                  elevation={thumbDragging ? 'floating' : 'md'}
                  pressed={thumbDragging}
                  className="fg-slider__thumb"
                />
              </div>
            );
          })}
        </GlassSurface>
      </div>

      {name !== undefined && (
        <>
          <input type="hidden" name={`${name}-min`} value={currentRange[0]} disabled={disabled} />
          <input type="hidden" name={`${name}-max`} value={currentRange[1]} disabled={disabled} />
        </>
      )}
    </div>
  );
});
