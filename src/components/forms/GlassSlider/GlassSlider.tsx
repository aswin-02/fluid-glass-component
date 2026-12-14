import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { GlassLens, GlassSurface } from '../../../foundations';
import { clampAndSnap } from '../shared/sliderMath';
import { useSliderMotion } from '../shared/useSliderMotion';
import type { GlassSliderProps } from './types';
import './GlassSlider.css';

/**
 * Interactive Fluid Glass slider combining a translucent track, luminous fill,
 * and an optical GlassLens thumb that refracts the live backdrop as it moves.
 */
export const GlassSlider = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  GlassSliderProps
>(function GlassSlider(
  {
    value: controlledValue,
    defaultValue,
    min = 0,
    max = 100,
    step = 1,
    onChange,
    onChangeCommit,
    size = 'md',
    orientation = 'horizontal',
    disabled = false,
    label,
    showValue = false,
    formatValue,
    leftIcon,
    rightIcon,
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
    name,
    className = '',
    style,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-valuetext': ariaValueText,
    ...rest
  },
  ref
) {
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max >= safeMin ? max : safeMin;
  const safeStep = step > 0 && Number.isFinite(step) ? step : 1;
  const span = safeMax - safeMin;

  const [uncontrolledValue, setUncontrolledValue] = useState<number>(() =>
    clampAndSnap(defaultValue ?? safeMin, safeMin, safeMax, safeStep)
  );
  const isControlled = controlledValue !== undefined;
  const currentValue = clampAndSnap(
    isControlled ? controlledValue : uncontrolledValue,
    safeMin,
    safeMax,
    safeStep
  );

  const [isDragging, setIsDragging] = useState(false);
  const pointer = useRef<{ id: number; offset: number } | null>(null);
  const dragChangedRef = useRef(false);
  const lastEmittedRef = useRef(currentValue);

  const trackRef = useRef<HTMLElement | null>(null);
  const labelId = useId();

  const percent =
    span > 0
      ? Math.min(100, Math.max(0, ((currentValue - safeMin) / span) * 100))
      : 0;
  const isVertical = orientation === 'vertical';
  const { thumbRef, fillRef, dragging } = useSliderMotion(percent, isVertical, disabled);

  const emitChange = useCallback(
    (next: number, baseline: number) => {
      if (next === baseline) return false;
      lastEmittedRef.current = next;
      if (!isControlled) {
        setUncontrolledValue(next);
      }
      onChange?.(next);
      return true;
    },
    [isControlled, onChange]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track || disabled) return;

    const handleWheel = (event: WheelEvent) => {
      if (pointer.current || event.defaultPrevented || event.ctrlKey || event.metaKey ||
          !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

      const candidate = currentValue - Math.sign(event.deltaY) * safeStep;
      const next = clampAndSnap(candidate, safeMin, safeMax, safeStep);
      if (next === currentValue) return;

      event.preventDefault();
      emitChange(next, currentValue);
      onChangeCommit?.(next);
    };

    // React delegates wheel events passively. Cancel page scrolling only for an actual step.
    track.addEventListener('wheel', handleWheel, { passive: false });
    return () => track.removeEventListener('wheel', handleWheel);
  }, [currentValue, disabled, emitChange, onChangeCommit, safeMax, safeMin, safeStep]);

  const valueFromPoint = useCallback(
    (clientX: number, clientY: number): number => {
      const el = trackRef.current;
      if (!el || span <= 0) return safeMin;
      if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) {
        return lastEmittedRef.current;
      }
      const rect = el.getBoundingClientRect();
      if (
        (isVertical && rect.height <= 0) ||
        (!isVertical && rect.width <= 0)
      ) {
        return lastEmittedRef.current;
      }
      const rawRatio = isVertical
        ? 1 - (clientY - rect.top) / rect.height
        : (clientX - rect.left) / rect.width;
      const ratio = Math.min(1, Math.max(0, rawRatio));
      return clampAndSnap(safeMin + ratio * span, safeMin, safeMax, safeStep);
    },
    [isVertical, safeMin, safeMax, safeStep, span]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (disabled || pointer.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    e.preventDefault();
    const thumb = thumbRef.current;
    if (!thumb) return;
    thumb.dataset.pointerFocus = 'true';
    thumb.focus({ preventScroll: true });

    const grabbed = thumb.contains(e.target as Node);
    let offset = 0;
    if (grabbed) {
      const rect = thumb.getBoundingClientRect();
      offset = isVertical
        ? e.clientY - (rect.top + rect.height / 2)
        : e.clientX - (rect.left + rect.width / 2);
    }
    pointer.current = { id: e.pointerId, offset };
    dragging.current = false;
    dragChangedRef.current = false;
    lastEmittedRef.current = currentValue;
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (grabbed) return;

    const next = valueFromPoint(e.clientX, e.clientY);
    if (emitChange(next, lastEmittedRef.current)) {
      dragChangedRef.current = true;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const active = pointer.current;
    if (!active || active.id !== e.pointerId || disabled) return;
    dragging.current = true;
    const next = valueFromPoint(
      isVertical ? e.clientX : e.clientX - active.offset,
      isVertical ? e.clientY - active.offset : e.clientY
    );
    if (emitChange(next, lastEmittedRef.current)) {
      dragChangedRef.current = true;
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLElement>) => {
    if (!pointer.current || pointer.current.id !== e.pointerId) return;
    pointer.current = null;
    dragging.current = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
    if (dragChangedRef.current) {
      dragChangedRef.current = false;
      onChangeCommit?.(lastEmittedRef.current);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;

    delete e.currentTarget.dataset.pointerFocus;
    const pageStep =
      span > 0
        ? Math.max(safeStep, Math.round(span / 10 / safeStep) * safeStep)
        : safeStep;
    let candidate: number | undefined;

    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        candidate = currentValue + safeStep;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        candidate = currentValue - safeStep;
        break;
      case 'PageUp':
        candidate = currentValue + pageStep;
        break;
      case 'PageDown':
        candidate = currentValue - pageStep;
        break;
      case 'Home':
        candidate = safeMin;
        break;
      case 'End':
        candidate = safeMax;
        break;
      default:
        return;
    }

    e.preventDefault();
    const next = clampAndSnap(candidate, safeMin, safeMax, safeStep);
    if (emitChange(next, currentValue)) {
      onChangeCommit?.(next);
    }
  };

  const formattedValue = formatValue
    ? formatValue(currentValue)
    : String(currentValue);
  const resolvedAriaLabelledBy =
    ariaLabelledBy ?? (label !== undefined && !ariaLabel ? labelId : undefined);
  const resolvedAriaLabel =
    ariaLabel ?? (resolvedAriaLabelledBy ? undefined : 'Slider');

  const fillStyle: React.CSSProperties = {
    ...(isVertical ? { height: `${percent}%` } : { width: `${percent}%` }),
    ...(fillColor ? { background: fillColor } : undefined),
  };

  const thumbPosStyle: React.CSSProperties = isVertical
    ? { bottom: `${percent}%` }
    : { left: `${percent}%` };

  return (
    <div
      ref={ref}
      data-dragging={isDragging ? 'true' : 'false'}
      data-disabled={disabled ? 'true' : 'false'}
      data-orientation={orientation}
      className={[
        'fg-slider',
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
            <span
              id={labelId}
              className="fg-slider__label"
              onClick={() => {
                if (!disabled) thumbRef.current?.focus();
              }}
            >
              {label}
            </span>
          )}
          {showValue && (
            <span className="fg-slider__value">{formattedValue}</span>
          )}
        </div>
      )}

      <div className="fg-slider__control">
        {leftIcon && (
          <span className="fg-slider__icon" aria-hidden="true">
            {leftIcon}
          </span>
        )}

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
            <span ref={fillRef} className="fg-slider__fill" style={fillStyle} />
          </span>

          {/* Ancestor style updates trigger GlassLens's MutationObserver so WebGL refraction tracks drag movement. */}
          <div
            ref={thumbRef}
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={resolvedAriaLabel}
            aria-labelledby={resolvedAriaLabelledBy}
            aria-valuemin={safeMin}
            aria-valuemax={safeMax}
            aria-valuenow={currentValue}
            aria-valuetext={
              ariaValueText ?? (formatValue ? formattedValue : undefined)
            }
            aria-orientation={orientation}
            aria-disabled={disabled || undefined}
            className="fg-slider__thumb-pos"
            style={thumbPosStyle}
            onKeyDown={handleKeyDown}
            onBlur={(event) => { delete event.currentTarget.dataset.pointerFocus; }}
          >
            <GlassLens
              aria-hidden="true"
              variant={thumbVariant}
              mode={mode}
              backdropSrc={backdropSrc}
              blur={0.18}
              refraction={isDragging ? 1.4 : 1.2}
              dispersion={0.55}
              specular={isDragging ? 0.24 : 0.16}
              magnification={isDragging ? 1.3 : 1.18}
              elevation={isDragging ? 'floating' : 'md'}
              pressed={isDragging}
              className="fg-slider__thumb"
            />
          </div>
        </GlassSurface>

        {rightIcon && (
          <span className="fg-slider__icon" aria-hidden="true">
            {rightIcon}
          </span>
        )}
      </div>

      {name !== undefined && (
        <input type="hidden" name={name} value={currentValue} disabled={disabled} />
      )}
    </div>
  );
});
