import { forwardRef, useId, useRef } from 'react';
import { GlassSurface } from '../../../foundations';
import { GlassFieldWrapper } from '../shared/GlassFieldWrapper';
import { ClearIcon } from '../shared/icons';
import { useControllableState } from '../shared/useControllableState';
import type { GlassTextInputProps } from './types';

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
 * Single-line Fluid Glass text input with optional icons, clear button,
 * label, helper text, and validation error messaging.
 */
export const GlassTextInput = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  GlassTextInputProps
>(function GlassTextInput(
  {
    value: controlledValue,
    defaultValue = '',
    onChange,
    onClear,
    leftIcon,
    rightIcon,
    clearable = false,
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
  forwardedRef
) {
  const autoId = useId();
  const inputId = providedId ?? `${autoId}-input`;
  const descriptionId = `${autoId}-desc`;
  const errorId = `${autoId}-err`;
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [value, setValue] = useControllableState<string>({
    value: controlledValue,
    defaultValue,
  });

  const hasError = Boolean(error);
  const describedBy = [
    ariaDescribedBy,
    hasError ? errorId : helperText !== undefined ? descriptionId : undefined,
  ]
    .filter(Boolean)
    .join(' ') || undefined;

  const showClear = clearable && !disabled && !readOnly && value.length > 0;

  return (
    <GlassFieldWrapper
      label={label}
      htmlFor={inputId}
      helperText={helperText}
      error={error}
      descriptionId={descriptionId}
      errorId={errorId}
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
        className={`fg-input-shell fg-input-shell--${size}`}
        onClick={() => {
          if (!disabled) inputRef.current?.focus();
        }}
      >
        {leftIcon && <span className="fg-field-icon">{leftIcon}</span>}
        <input
          ref={mergeRefs(inputRef, forwardedRef)}
          id={inputId}
          value={value}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-invalid={ariaInvalid ?? (hasError || undefined)}
          aria-describedby={describedBy}
          className="fg-native-input"
          onChange={(event) => {
            setValue(event.target.value);
            onChange?.(event.target.value, event);
          }}
          {...rest}
        />
        {showClear && (
          <button
            type="button"
            className="fg-field-btn"
            aria-label="Clear input"
            onClick={(e) => {
              e.stopPropagation();
              setValue('');
              onClear?.();
              const input = inputRef.current;
              if (input) {
                const target = Object.create(input, {
                  value: { value: '', writable: true },
                });
                const synthetic = {
                  ...e,
                  target,
                  currentTarget: target,
                } as unknown as React.ChangeEvent<HTMLInputElement>;
                onChange?.('', synthetic);
                input.focus();
              }
            }}
          >
            <ClearIcon />
          </button>
        )}
        {rightIcon && <span className="fg-field-icon">{rightIcon}</span>}
      </GlassSurface>
    </GlassFieldWrapper>
  );
});
