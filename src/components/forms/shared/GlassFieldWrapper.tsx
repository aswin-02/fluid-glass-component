import type { HTMLAttributes, ReactNode } from 'react';
import './forms.css';

export interface GlassFieldWrapperProps extends HTMLAttributes<HTMLDivElement> {
  label?: ReactNode;
  labelId?: string;
  htmlFor?: string;
  helperText?: ReactNode;
  error?: ReactNode;
  descriptionId?: string;
  errorId?: string;
  required?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
}

/**
 * Shared label, description, and error layout for Fluid Glass form controls.
 */
export function GlassFieldWrapper({
  label,
  labelId,
  htmlFor,
  helperText,
  error,
  descriptionId,
  errorId,
  required = false,
  disabled = false,
  fullWidth = true,
  className = '',
  children,
  ...rest
}: GlassFieldWrapperProps) {
  const hasError = Boolean(error);

  return (
    <div
      data-disabled={disabled ? 'true' : 'false'}
      data-invalid={hasError ? 'true' : 'false'}
      className={[
        'fg-field',
        fullWidth ? 'fg-field--full' : '',
        disabled ? 'fg-field--disabled' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {label !== undefined && (
        <label id={labelId} htmlFor={htmlFor} className="fg-field__label">
          <span>{label}</span>
          {required && (
            <span className="fg-field__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      {children}

      {hasError ? (
        <span id={errorId} role="alert" className="fg-field__error">
          {error}
        </span>
      ) : (
        helperText !== undefined && (
          <span id={descriptionId} className="fg-field__helper">
            {helperText}
          </span>
        )
      )}
    </div>
  );
}
