import { forwardRef } from 'react';
import { GlassContainer } from './GlassContainer';
import { GlassDivider } from './GlassDivider';
import type { GlassPanelProps } from '../types';
import '../foundations.css';

/**
 * Elevated glass surface for cards, inspector panels, popovers, and sheets.
 * Supports optional header and footer slots separated by GlassDivider.
 */
export const GlassPanel = /* @__PURE__ */ forwardRef<HTMLElement, GlassPanelProps>(
  function GlassPanel(
    {
      variant = 'frosted',
      elevation = 'lg',
      padding = 'lg',
      radius = 26,
      gap = 14,
      hoverOverlay = false,
      clickAnimation = false,
      header,
      footer,
      className = '',
      children,
      ...rest
    },
    ref
  ) {
    return (
      <GlassContainer
        ref={ref}
        variant={variant}
        elevation={elevation}
        padding={padding}
        radius={radius}
        gap={gap}
        hoverOverlay={hoverOverlay}
        clickAnimation={clickAnimation}
        className={`fg-panel ${className}`.trim()}
        {...rest}
      >
        {header && (
          <>
            <div className="fg-panel__header">{header}</div>
            <GlassDivider variant="luminous" />
          </>
        )}
        <div className="fg-panel__body">{children}</div>
        {footer && (
          <>
            <GlassDivider variant="subtle" />
            <div className="fg-panel__footer">{footer}</div>
          </>
        )}
      </GlassContainer>
    );
  }
);
