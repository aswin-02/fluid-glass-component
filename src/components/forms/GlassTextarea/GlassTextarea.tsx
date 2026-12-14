import { forwardRef, useEffect, useId, useRef } from 'react';
import { GlassSurface } from '../../../foundations';
import { GlassFieldWrapper } from '../shared/GlassFieldWrapper';
import { useControllableState } from '../shared/useControllableState';
import type { GlassTextareaProps } from './types';
import './GlassTextarea.css';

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
 * Multi-line Fluid Glass textarea with optional auto-resize and character count.
 */
export const GlassTextarea = /* @__PURE__ */ forwardRef<
  HTMLTextAreaElement,
  GlassTextareaProps
>(function GlassTextarea(
  {
    value: controlledValue,
    defaultValue = '',
    onChange,
    autoResize = false,
    showCount = false,
    resize = 'vertical',
    rows = 3,
    maxLength,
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
    radius = 16,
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
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    ...rest
  },
  forwardedRef
) {
  const autoId = useId();
  const textareaId = providedId ?? `${autoId}-textarea`;
  const descriptionId = `${autoId}-desc`;
  const errorId = `${autoId}-err`;
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [value, setValue] = useControllableState<string>({
    value: controlledValue,
    defaultValue,
  });

  useEffect(() => {
    if (!autoResize || !textareaRef.current) return;
    const el = textareaRef.current;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [autoResize, value]);

  const hasError = Boolean(error);
  const describedBy = [
    ariaDescribedBy,
    hasError ? errorId : helperText !== undefined ? descriptionId : undefined,
  ]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <GlassFieldWrapper
      label={label}
      htmlFor={textareaId}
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
        className={`fg-input-shell fg-textarea-shell fg-textarea-shell--${size}`}
      >
        <textarea
          ref={mergeRefs(textareaRef, forwardedRef)}
          id={textareaId}
          rows={rows}
          maxLength={maxLength}
          value={value}
          disabled={disabled}
          required={required}
          aria-invalid={ariaInvalid ?? (hasError || undefined)}
          aria-describedby={describedBy}
          className="fg-native-textarea"
          style={{ resize: autoResize ? 'none' : resize }}
          onChange={(event) => {
            setValue(event.target.value);
            onChange?.(event.target.value, event);
          }}
          {...rest}
        />
      </GlassSurface>
      {showCount && (
        <span className="fg-textarea__count">
          {value.length}
          {maxLength !== undefined ? ` / ${maxLength}` : ''}
        </span>
      )}
    </GlassFieldWrapper>
  );
});
