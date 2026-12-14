import { forwardRef, useEffect, useId, useState } from 'react';
import { GlassSurface } from '../../../foundations';
import { GlassFieldWrapper } from '../shared/GlassFieldWrapper';
import { MinusIcon, PlusIcon } from '../shared/icons';
import { clampAndSnap } from '../shared/sliderMath';
import { useControllableState } from '../shared/useControllableState';
import type { GlassNumberInputProps } from './types';
import './GlassNumberInput.css';

/**
 * Fluid Glass numeric spinbutton input with clamped step increments,
 * keyboard arrow stepping, and integrated +/- controls.
 */
export const GlassNumberInput = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  GlassNumberInputProps
>(function GlassNumberInput(
  {
    value: controlledValue,
    defaultValue = 0,
    onChange,
    min = -Infinity,
    max = Infinity,
    step = 1,
    prefix,
    suffix,
    showSteppers = true,
    label,
    helperText,
    error,
    required = false,
    disabled = false,
    fullWidth = true,
    size = 'md',
    variant = 'dark',
    mode,
    backdropSrc,
    radius = 14,
    blur,
    refraction,
    dispersion,
    specular,
    magnification,
    tintColor,
    tintOpacity,
    hoverOverlay = false,
    clickAnimation = false,
    id: providedId,
    className = '',
    style,
    readOnly,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    ...rest
  },
  ref
) {
  const autoId = useId();
  const inputId = providedId ?? `${autoId}-num`;
  const descId = `${autoId}-desc`;
  const errId = `${autoId}-err`;
  const safeStep = step > 0 && Number.isFinite(step) ? step : 1;

  const clampValue = (raw: number) => {
    const low = Number.isFinite(min) ? min : -Number.MAX_SAFE_INTEGER;
    const high = Number.isFinite(max) ? max : Number.MAX_SAFE_INTEGER;
    return clampAndSnap(raw, low, high, safeStep);
  };

  const [value, setValue] = useControllableState<number>({
    value: controlledValue,
    defaultValue: clampValue(defaultValue),
    onChange,
  });

  const [draft, setDraft] = useState(String(value));
  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const applyDelta = (delta: number) => {
    if (disabled || readOnly) return;
    const next = clampValue(value + delta);
    setValue(next);
    setDraft(String(next));
  };

  const commitDraft = () => {
    const parsed = Number(draft.trim());
    if (draft.trim() === '' || !Number.isFinite(parsed)) {
      setDraft(String(value));
      return;
    }
    const next = clampValue(parsed);
    setValue(next);
    setDraft(String(next));
  };

  const hasError = Boolean(error);
  const atMin = Number.isFinite(min) && value <= min;
  const atMax = Number.isFinite(max) && value >= max;

  return (
    <GlassFieldWrapper
      label={label}
      htmlFor={inputId}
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
        className={`fg-input-shell fg-input-shell--${size} fg-number`}
      >
        {showSteppers && (
          <button
            type="button"
            className="fg-field-btn"
            aria-label="Decrease value"
            disabled={disabled || readOnly || atMin}
            onClick={() => applyDelta(-safeStep)}
          >
            <MinusIcon />
          </button>
        )}

        {prefix && <span className="fg-number__adornment">{prefix}</span>}

        <input
          ref={ref}
          id={inputId}
          type="text"
          inputMode="decimal"
          role="spinbutton"
          value={draft}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-valuemin={Number.isFinite(min) ? min : undefined}
          aria-valuemax={Number.isFinite(max) ? max : undefined}
          aria-valuenow={value}
          aria-invalid={ariaInvalid ?? (hasError || undefined)}
          aria-describedby={
            [
              ariaDescribedBy,
              hasError ? errId : helperText !== undefined ? descId : undefined,
            ]
              .filter(Boolean)
              .join(' ') || undefined
          }
          className="fg-native-input fg-number__input"
          onChange={(e) => {
            setDraft(e.target.value);
            const parsed = Number(e.target.value.trim());
            if (e.target.value.trim() !== '' && Number.isFinite(parsed)) {
              const bounded = clampValue(parsed);
              if (bounded === parsed) setValue(bounded);
            }
          }}
          onBlur={commitDraft}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              applyDelta(safeStep);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              applyDelta(-safeStep);
            } else if (e.key === 'PageUp') {
              e.preventDefault();
              applyDelta(safeStep * 10);
            } else if (e.key === 'PageDown') {
              e.preventDefault();
              applyDelta(-safeStep * 10);
            } else if (e.key === 'Enter') {
              commitDraft();
            }
          }}
          {...rest}
        />

        {suffix && <span className="fg-number__adornment">{suffix}</span>}

        {showSteppers && (
          <button
            type="button"
            className="fg-field-btn"
            aria-label="Increase value"
            disabled={disabled || readOnly || atMax}
            onClick={() => applyDelta(safeStep)}
          >
            <PlusIcon />
          </button>
        )}
      </GlassSurface>
    </GlassFieldWrapper>
  );
});
