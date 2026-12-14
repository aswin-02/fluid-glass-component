import { forwardRef, useId, useRef } from 'react';
import { GlassSurface } from '../../../foundations';
import { GlassFieldWrapper } from '../shared/GlassFieldWrapper';
import { useControllableState } from '../shared/useControllableState';
import type { GlassOtpInputProps } from './types';
import './GlassOtpInput.css';

function filterChars(raw: string, type: 'numeric' | 'alphanumeric'): string {
  return type === 'numeric'
    ? raw.replace(/[^0-9]/g, '')
    : raw.replace(/[^a-zA-Z0-9]/g, '');
}

/**
 * Multi-cell Fluid Glass verification / OTP input with auto-advance,
 * backspace navigation, arrow traversal, and full clipboard paste support.
 */
export const GlassOtpInput = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  GlassOtpInputProps
>(function GlassOtpInput(
  {
    value: controlledValue,
    defaultValue = '',
    onChange,
    onComplete,
    length = 6,
    type = 'numeric',
    mask = false,
    autoFocus = false,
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
    radius = 12,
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
    ...rest
  },
  ref
) {
  const autoId = useId();
  const labelId = `${autoId}-label`;
  const descId = `${autoId}-desc`;
  const errId = `${autoId}-err`;
  const slotCount = Math.max(1, Math.floor(length));
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const [rawValue, setRawValue] = useControllableState<string>({
    value: controlledValue,
    defaultValue: filterChars(defaultValue, type).slice(0, slotCount),
    onChange,
  });

  const clean = filterChars(rawValue, type).slice(0, slotCount);
  const chars = Array.from({ length: slotCount }, (_, idx) => clean[idx] ?? '');
  const hasError = Boolean(error);

  const commitChars = (nextChars: string[]) => {
    const joined = nextChars.join('').slice(0, slotCount);
    setRawValue(joined);
    if (joined.length === slotCount) {
      onComplete?.(joined);
    }
  };

  const focusSlot = (index: number) => {
    const clamped = Math.max(0, Math.min(slotCount - 1, index));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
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
      <div
        ref={ref}
        role="group"
        aria-labelledby={label !== undefined ? labelId : undefined}
        aria-label={label === undefined ? 'One-time passcode' : undefined}
        className={`fg-otp fg-otp--${size}`}
        {...rest}
      >
        {chars.map((char, index) => (
          <GlassSurface
            key={index}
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
            className={`fg-otp__cell ${char ? 'fg-otp__cell--filled' : ''} ${
              hasError ? 'fg-otp__cell--invalid' : ''
            }`.trim()}
          >
            <input
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type={mask ? 'password' : 'text'}
              inputMode={type === 'numeric' ? 'numeric' : 'text'}
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              autoFocus={autoFocus && index === 0}
              maxLength={slotCount}
              value={char}
              disabled={disabled}
              aria-label={`Character ${index + 1} of ${slotCount}`}
              aria-invalid={hasError || undefined}
              className="fg-otp__input"
              onChange={(e) => {
                const incoming = filterChars(e.target.value, type);
                if (!incoming) {
                  const next = [...chars];
                  next[index] = '';
                  commitChars(next);
                  return;
                }
                const next = [...chars];
                for (let offset = 0; offset < incoming.length && index + offset < slotCount; offset += 1) {
                  next[index + offset] = incoming[offset];
                }
                commitChars(next);
                focusSlot(Math.min(slotCount - 1, index + incoming.length));
              }}
              onKeyDown={(e) => {
                if (e.key === 'Backspace') {
                  e.preventDefault();
                  const next = [...chars];
                  if (next[index]) {
                    next[index] = '';
                    commitChars(next);
                  } else if (index > 0) {
                    next[index - 1] = '';
                    commitChars(next);
                    focusSlot(index - 1);
                  }
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  focusSlot(index - 1);
                } else if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  focusSlot(index + 1);
                }
              }}
              onPaste={(e) => {
                e.preventDefault();
                const pasted = filterChars(
                  e.clipboardData.getData('text'),
                  type
                );
                if (!pasted) return;
                const next = [...chars];
                for (let offset = 0; offset < pasted.length && index + offset < slotCount; offset += 1) {
                  next[index + offset] = pasted[offset];
                }
                commitChars(next);
                focusSlot(Math.min(slotCount - 1, index + pasted.length));
              }}
            />
          </GlassSurface>
        ))}
      </div>

      {name !== undefined && (
        <input type="hidden" name={name} value={clean} disabled={disabled} />
      )}
    </GlassFieldWrapper>
  );
});
