import React from 'react';
import type { GlassHighlightProps } from '../types';
import '../foundations.css';

/**
 * Dynamic light reflection primitive providing directional rim specular,
 * top/bottom caustic bounce, and pointer-reactive sheen.
 */
export const GlassHighlight: React.FC<GlassHighlightProps> = ({
  intensity,
  pointerX,
  pointerY,
  pointerActive,
  caustic = true,
  rim = true,
  className = '',
  style,
  ...rest
}) => {
  const vars: React.CSSProperties = {
    ...(intensity !== undefined ? { '--fg-specular': String(intensity) } : {}),
    ...(pointerX !== undefined
      ? { '--fg-pointer-x': `${(pointerX * 100).toFixed(1)}%` }
      : {}),
    ...(pointerY !== undefined
      ? { '--fg-pointer-y': `${(pointerY * 100).toFixed(1)}%` }
      : {}),
    ...(pointerActive !== undefined
      ? { '--fg-pointer-active': String(pointerActive) }
      : {}),
    ...style,
  } as React.CSSProperties;

  return (
    <span
      aria-hidden="true"
      className={`fg-highlight ${className}`.trim()}
      style={vars}
      {...rest}
    >
      {rim && <span className="fg-highlight__rim" />}
      {caustic && <span className="fg-highlight__caustic" />}
      <span className="fg-highlight__sheen" />
    </span>
  );
};
