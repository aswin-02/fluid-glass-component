import { forwardRef } from 'react';
import { GlassTextInput } from '../GlassTextInput';
import { EyeIcon, EyeOffIcon } from '../shared/icons';
import { useControllableState } from '../shared/useControllableState';
import type { GlassPasswordInputProps } from './types';
import './GlassPasswordInput.css';

function computeStrength(password: string): number {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;
  return Math.max(1, score);
}

/**
 * Fluid Glass password field built on GlassTextInput with an accessible
 * visibility toggle and optional password strength meter.
 */
export const GlassPasswordInput = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  GlassPasswordInputProps
>(function GlassPasswordInput(
  {
    visible: controlledVisible,
    defaultVisible = false,
    onVisibleChange,
    showStrength = false,
    value: controlledValue,
    defaultValue = '',
    onChange,
    rightIcon,
    disabled = false,
    className = '',
    ...rest
  },
  ref
) {
  const [visible, setVisible] = useControllableState<boolean>({
    value: controlledVisible,
    defaultValue: defaultVisible,
    onChange: onVisibleChange,
  });

  const [trackedValue, setTrackedValue] = useControllableState<string>({
    value: controlledValue,
    defaultValue,
  });

  const strength = showStrength ? computeStrength(trackedValue) : 0;

  return (
    <div className={`fg-password ${className}`.trim()}>
      <GlassTextInput
        ref={ref}
        type={visible ? 'text' : 'password'}
        value={controlledValue}
        defaultValue={controlledValue === undefined ? defaultValue : undefined}
        disabled={disabled}
        onChange={(next, event) => {
          setTrackedValue(next);
          onChange?.(next, event);
        }}
        rightIcon={
          <span className="fg-password__actions">
            <button
              type="button"
              className="fg-field-btn"
              disabled={disabled}
              aria-label={visible ? 'Hide password' : 'Show password'}
              aria-pressed={visible}
              onClick={(e) => {
                e.stopPropagation();
                setVisible(!visible);
              }}
            >
              {visible ? <EyeOffIcon /> : <EyeIcon />}
            </button>
            {rightIcon}
          </span>
        }
        {...rest}
      />

      {showStrength && (
        <div
          className="fg-password__strength"
          aria-label={`Password strength: ${strength} of 4`}
          data-strength={strength}
        >
          {[1, 2, 3, 4].map((level) => (
            <span
              key={level}
              className={`fg-password__bar ${
                strength >= level ? 'fg-password__bar--active' : ''
              }`.trim()}
            />
          ))}
        </div>
      )}
    </div>
  );
});
