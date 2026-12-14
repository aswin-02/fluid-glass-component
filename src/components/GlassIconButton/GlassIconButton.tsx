import { forwardRef } from 'react';
import { FluidGlassButton } from '../FluidGlassButton';
import type { GlassIconButtonProps } from './types';
import './GlassIconButton.css';

/**
 * Compact square or circular Fluid Glass button dedicated to icon-only actions.
 */
export const GlassIconButton = /* @__PURE__ */ forwardRef<HTMLButtonElement, GlassIconButtonProps>(
  function GlassIconButton(
    {
      icon,
      children,
      size = 'md',
      radius = 'pill',
      badge,
      className = '',
      ...rest
    },
    ref
  ) {
    const content = icon ?? children;
    const isDotBadge = badge === true;

    const button = (
      <FluidGlassButton
        ref={ref}
        size="icon"
        radius={radius}
        className={`fg-icon-btn fg-icon-btn--${size} ${className}`.trim()}
        {...rest}
      >
        {content}
      </FluidGlassButton>
    );

    if (badge === undefined || badge === false || badge === null) {
      return button;
    }

    return (
      <span className="fg-icon-btn-wrap">
        {button}
        <span
          aria-hidden="true"
          className={`fg-icon-btn__badge ${isDotBadge ? 'fg-icon-btn__badge--dot' : ''}`.trim()}
        >
          {isDotBadge ? null : badge}
        </span>
      </span>
    );
  }
);
