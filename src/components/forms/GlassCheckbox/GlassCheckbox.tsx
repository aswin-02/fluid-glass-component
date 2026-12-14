import { forwardRef, useEffect, useId, useRef } from 'react';
import { GlassSurface } from '../../../foundations';
import { CheckIcon, MinusIcon } from '../shared/icons';
import { useControllableState } from '../shared/useControllableState';
import type { GlassCheckboxProps } from './types';
import '../shared/forms.css';
import './GlassCheckbox.css';

function mergeRefs<T>(
  ...refs: Array<React.Ref<T> | undefined>
): React.RefCallback<T> {
  return (value) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === 'function') ref(value);
      else (ref as React.MutableRefObject<T | null>).current = value;
    }
  };
}

/**
 * Fluid Glass checkbox with controlled/uncontrolled state, indeterminate
 * support, and optical glass checkmark feedback.
 */
export const GlassCheckbox = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  GlassCheckboxProps
>(function GlassCheckbox(
  {
    checked: controlledChecked,
    defaultChecked = false,
    indeterminate = false,
    onChange,
    label,
    description,
    error,
    size = 'md',
    variant = 'dark',
    activeVariant = 'tinted',
    mode,
    backdropSrc,
    blur,
    refraction,
    dispersion,
    specular,
    magnification,
    tintColor,
    tintOpacity,
    hoverOverlay = true,
    clickAnimation = true,
    disabled = false,
    required = false,
    id: providedId,
    className = '',
    style,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    ...rest
  },
  forwardedRef
) {
  const autoId = useId();
  const inputId = providedId ?? `${autoId}-checkbox`;
  const descId = `${autoId}-desc`;
  const errId = `${autoId}-err`;
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [checked, setChecked] = useControllableState<boolean>({
    value: controlledChecked,
    defaultValue: defaultChecked,
  });

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const isActive = checked || indeterminate;
  const hasError = Boolean(error);
  const describedBy = [
    ariaDescribedBy,
    description !== undefined ? descId : undefined,
    hasError ? errId : undefined,
  ]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div
      data-checked={checked ? 'true' : 'false'}
      data-indeterminate={indeterminate ? 'true' : 'false'}
      data-disabled={disabled ? 'true' : 'false'}
      className={[
        'fg-choice-wrap',
        `fg-choice-wrap--${size}`,
        disabled ? 'fg-choice-wrap--disabled' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
    >
      <label htmlFor={inputId} className="fg-choice">
        <input
          ref={mergeRefs(inputRef, forwardedRef)}
          id={inputId}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          required={required}
          aria-checked={indeterminate ? 'mixed' : checked}
          aria-invalid={ariaInvalid ?? (hasError || undefined)}
          aria-describedby={describedBy}
          className="fg-sr-input"
          onChange={(event) => {
            setChecked(event.target.checked);
            onChange?.(event.target.checked, event);
          }}
          {...rest}
        />

        <GlassSurface
          aria-hidden="true"
          variant={isActive ? activeVariant : variant}
          mode={mode}
          backdropSrc={backdropSrc}
          radius={7}
          blur={blur}
          refraction={refraction}
          dispersion={dispersion}
          specular={specular}
          magnification={magnification}
          tintColor={tintColor}
          tintOpacity={tintOpacity}
          hoverOverlay={hoverOverlay && !disabled}
          clickAnimation={clickAnimation && !disabled}
          elevation="sm"
          className={`fg-checkbox__box ${isActive ? 'fg-checkbox__box--active' : ''}`}
        >
          <span className="fg-checkbox__glyph">
            {indeterminate ? <MinusIcon /> : checked ? <CheckIcon /> : null}
          </span>
        </GlassSurface>

        {(label !== undefined || description !== undefined) && (
          <span className="fg-choice__text">
            {label !== undefined && (
              <span className="fg-choice__label">{label}</span>
            )}
            {description !== undefined && (
              <span id={descId} className="fg-choice__desc">
                {description}
              </span>
            )}
          </span>
        )}
      </label>

      {hasError && (
        <span id={errId} role="alert" className="fg-field__error">
          {error}
        </span>
      )}
    </div>
  );
});
