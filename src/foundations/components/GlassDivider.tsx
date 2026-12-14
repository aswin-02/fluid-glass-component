import React from 'react';
import type { GlassDividerProps } from '../types';
import '../foundations.css';

/**
 * Translucent hairline separator that catches specular edge light without
 * breaking optical flow across glass panels and toolbars.
 */
export const GlassDivider: React.FC<GlassDividerProps> = ({
  orientation = 'horizontal',
  variant = 'luminous',
  inset = 0,
  className = '',
  style,
  ...rest
}) => {
  const insetStyle: React.CSSProperties =
    inset > 0
      ? orientation === 'horizontal'
        ? { marginInline: `${inset}px`, width: `calc(100% - ${inset * 2}px)` }
        : { marginBlock: `${inset}px`, height: `calc(100% - ${inset * 2}px)` }
      : {};

  return (
    <hr
      aria-orientation={orientation}
      className={`fg-divider fg-divider--${orientation} fg-divider--${variant} ${className}`.trim()}
      style={{ ...insetStyle, ...style }}
      {...rest}
    />
  );
};
