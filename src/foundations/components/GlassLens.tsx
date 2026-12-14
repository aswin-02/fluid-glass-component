import { forwardRef } from 'react';
import { GlassSurface } from './GlassSurface';
import type { GlassLensProps } from '../types';

/**
 * Optical magnification and edge meniscus refraction surface.
 * Defaults to `clear` glass with heightened refraction & center magnification.
 */
export const GlassLens = /* @__PURE__ */ forwardRef<HTMLElement, GlassLensProps>(
  function GlassLens(
    {
      size,
      variant = 'clear',
      blur = 0.2,
      refraction = 1.25,
      dispersion = 0.6,
      magnification = 1.25,
      specular = 0.1,
      radius = 'pill',
      elevation = 'lg',
      className = '',
      style,
      children,
      ...rest
    },
    ref
  ) {
    const sizeStyle = size
      ? { width: size, height: size, ...style }
      : style;

    return (
      <GlassSurface
        ref={ref}
        variant={variant}
        blur={blur}
        refraction={refraction}
        dispersion={dispersion}
        magnification={magnification}
        specular={specular}
        radius={radius}
        elevation={elevation}
        className={`fg-lens ${className}`.trim()}
        style={sizeStyle}
        {...rest}
      >
        {children}
      </GlassSurface>
    );
  }
);
