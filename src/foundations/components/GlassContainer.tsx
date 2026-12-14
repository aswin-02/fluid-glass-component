import { forwardRef } from 'react';
import { GlassSurface } from './GlassSurface';
import type { GlassContainerProps, GlassPadding } from '../types';
import '../foundations.css';

const PADDING_MAP: Record<GlassPadding, string> = {
  none: '0px',
  sm: '10px 14px',
  md: '16px 20px',
  lg: '22px 26px',
  xl: '28px 32px',
};

const ALIGN_MAP = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  stretch: 'stretch',
} as const;

const JUSTIFY_MAP = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
} as const;

/**
 * Reusable glass layout wrapper built on GlassSurface with spacing,
 * flex direction, alignment, and maxWidth ergonomics.
 */
export const GlassContainer = /* @__PURE__ */ forwardRef<HTMLElement, GlassContainerProps>(
  function GlassContainer(
    {
      padding = 'md',
      direction = 'column',
      gap = 12,
      align = 'stretch',
      justify = 'start',
      maxWidth,
      radius = 22,
      elevation = 'md',
      className = '',
      style,
      children,
      ...rest
    },
    ref
  ) {
    const layoutStyle: React.CSSProperties = {
      padding: PADDING_MAP[padding],
      flexDirection: direction,
      gap: `${gap}px`,
      alignItems: ALIGN_MAP[align],
      justifyContent: JUSTIFY_MAP[justify],
      ...(maxWidth !== undefined
        ? {
            maxWidth: typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth,
            width: '100%',
          }
        : {}),
      ...style,
    };

    return (
      <GlassSurface
        ref={ref}
        radius={radius}
        elevation={elevation}
        className={`fg-container ${className}`.trim()}
        style={layoutStyle}
        {...rest}
      >
        {children}
      </GlassSurface>
    );
  }
);
