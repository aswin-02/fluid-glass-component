import { forwardRef } from 'react';
import { FluidGlassButton } from '../FluidGlassButton';
import type { GlassLoadingButtonProps } from './types';
import './GlassLoadingButton.css';

/**
 * Fluid Glass button tailored for async workflows with configurable spinner
 * placement, optional `loadingText`, and layout-stable center loading.
 */
export const GlassLoadingButton = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  GlassLoadingButtonProps
>(function GlassLoadingButton(
  {
    loading = false,
    loadingText,
    spinnerPosition = 'start',
    spinner,
    leftIcon,
    rightIcon,
    disabled = false,
    children,
    className = '',
    ...rest
  },
  ref
) {
  const spinnerEl = spinner ?? (
    <span className="fg-btn__spinner" aria-hidden="true" />
  );

  const isCenteredSwap =
    loading && spinnerPosition === 'center' && loadingText === undefined;

  const resolvedLeftIcon =
    loading && spinnerPosition === 'start'
      ? spinnerEl
      : loading
        ? undefined
        : leftIcon;

  const resolvedRightIcon =
    loading && spinnerPosition === 'end'
      ? spinnerEl
      : loading
        ? undefined
        : rightIcon;

  const displayContent = loading && loadingText !== undefined ? loadingText : children;

  return (
    <FluidGlassButton
      ref={ref}
      loading={false}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-loading={loading ? 'true' : 'false'}
      leftIcon={resolvedLeftIcon}
      rightIcon={resolvedRightIcon}
      className={`fg-loading-btn ${className}`.trim()}
      {...rest}
    >
      <span
        className={`fg-loading-btn__content ${
          isCenteredSwap ? 'fg-loading-btn__content--hidden' : ''
        }`.trim()}
      >
        {displayContent}
      </span>
      {isCenteredSwap && (
        <span className="fg-loading-btn__center-spinner">{spinnerEl}</span>
      )}
    </FluidGlassButton>
  );
});
