import { forwardRef, useId, useState } from 'react';
import { GlassSurface } from '../../../foundations';
import { GlassFieldWrapper } from '../shared/GlassFieldWrapper';
import { StarIcon } from '../shared/icons';
import { useControllableState } from '../shared/useControllableState';
import type { GlassRatingProps } from './types';
import './GlassRating.css';

/**
 * Interactive Fluid Glass star rating supporting half-star precision,
 * hover preview, clear-on-repeat, and full WAI-ARIA slider keyboard navigation.
 */
export const GlassRating = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  GlassRatingProps
>(function GlassRating(
  {
    value: controlledValue,
    defaultValue = 0,
    onChange,
    max = 5,
    allowHalf = false,
    allowClear = true,
    readOnly = false,
    icon,
    name,
    label,
    helperText,
    error,
    required = false,
    disabled = false,
    fullWidth = false,
    size = 'md',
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
    className = '',
    style,
    'aria-label': ariaLabel,
    ...rest
  },
  ref
) {
  const autoId = useId();
  const labelId = `${autoId}-label`;
  const descId = `${autoId}-desc`;
  const errId = `${autoId}-err`;
  const maxStars = Math.max(1, Math.floor(max));
  const step = allowHalf ? 0.5 : 1;

  const [value, setValue] = useControllableState<number>({
    value: controlledValue,
    defaultValue,
    onChange,
  });
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const normalizeRating = (rating: number) =>
    Math.min(maxStars, Math.max(0, allowHalf ? rating : Math.round(rating)));
  const clamped = normalizeRating(value);
  const displayValue = hoverValue === null ? clamped : normalizeRating(hoverValue);
  const interactive = !disabled && !readOnly;

  const selectRating = (next: number) => {
    if (!interactive) return;
    if (allowClear && next === clamped) {
      setValue(0);
    } else {
      setValue(next);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive) return;
    let next: number | undefined;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      next = Math.min(maxStars, clamped + step);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      next = Math.max(0, clamped - step);
    } else if (e.key === 'Home') {
      next = 0;
    } else if (e.key === 'End') {
      next = maxStars;
    } else {
      return;
    }

    e.preventDefault();
    if (next !== clamped) setValue(next);
  };

  return (
    <GlassFieldWrapper
      label={label}
      labelId={labelId}
      helperText={helperText}
      error={error}
      descriptionId={descId}
      errorId={errId}
      required={required}
      disabled={disabled}
      fullWidth={fullWidth}
      className={className}
      style={style}
    >
      <GlassSurface
        ref={ref}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-labelledby={label !== undefined ? labelId : undefined}
        aria-label={label === undefined ? (ariaLabel ?? 'Rating') : undefined}
        aria-valuemin={0}
        aria-valuemax={maxStars}
        aria-valuenow={clamped}
        aria-valuetext={`${clamped} out of ${maxStars}`}
        aria-readonly={readOnly || undefined}
        aria-disabled={disabled || undefined}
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
        className={`fg-rating fg-rating--${size}`}
        onKeyDown={handleKeyDown}
        onMouseLeave={() => setHoverValue(null)}
        {...rest}
      >
        {Array.from({ length: maxStars }, (_, idx) => {
          const starIndex = idx + 1;
          const fillRatio = Math.min(1, Math.max(0, displayValue - idx));

          return (
            <span
              key={starIndex}
              className="fg-rating__star"
              onMouseMove={(e) => {
                if (!interactive) return;
                if (!allowHalf) {
                  setHoverValue(starIndex);
                  return;
                }
                const rect = e.currentTarget.getBoundingClientRect();
                const isLeftHalf = rect.width > 0 && e.clientX - rect.left < rect.width / 2;
                setHoverValue(isLeftHalf ? idx + 0.5 : starIndex);
              }}
              onClick={(e) => {
                if (!interactive) return;
                if (!allowHalf) {
                  selectRating(starIndex);
                  return;
                }
                const rect = e.currentTarget.getBoundingClientRect();
                const isLeftHalf = rect.width > 0 && e.clientX - rect.left < rect.width / 2;
                selectRating(isLeftHalf ? idx + 0.5 : starIndex);
              }}
            >
              <span className="fg-rating__star-empty" aria-hidden="true">
                {icon ?? <StarIcon />}
              </span>
              <span
                className="fg-rating__star-fill"
                aria-hidden="true"
                style={{ clipPath: `inset(0 ${(1 - fillRatio) * 100}% 0 0)` }}
              >
                {icon ?? <StarIcon filled />}
              </span>
            </span>
          );
        })}
      </GlassSurface>

      {name !== undefined && (
        <input type="hidden" name={name} value={clamped} disabled={disabled} />
      )}
    </GlassFieldWrapper>
  );
});
