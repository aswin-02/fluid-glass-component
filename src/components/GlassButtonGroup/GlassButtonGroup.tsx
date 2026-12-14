import { Children, Fragment, forwardRef } from 'react';
import { GlassDivider, GlassSurface } from '../../foundations';
import type { GlassButtonGroupProps } from './types';
import './GlassButtonGroup.css';

/**
 * Groups multiple Fluid Glass buttons either inside a single seamless glass
 * capsule separated by hairline dividers (`attached`) or with spacing between
 * individual glass pills.
 */
export const GlassButtonGroup = /* @__PURE__ */ forwardRef<HTMLElement, GlassButtonGroupProps>(
  function GlassButtonGroup(
    {
      children,
      orientation = 'horizontal',
      attached = true,
      gap = 8,
      variant,
      mode,
      backdropSrc,
      radius,
      blur,
      refraction,
      dispersion,
      specular,
      tintColor,
      tintOpacity,
      hoverOverlay = false,
      clickAnimation = false,
      fullWidth = false,
      className = '',
      style,
      role = 'group',
      ...rest
    },
    ref
  ) {
    const items = Children.toArray(children).filter(Boolean);
    const resolvedRadius =
      radius ?? (orientation === 'horizontal' ? 'pill' : 20);

    const groupClasses = [
      'fg-btn-group',
      `fg-btn-group--${orientation}`,
      attached ? 'fg-btn-group--attached' : 'fg-btn-group--spaced',
      fullWidth ? 'fg-btn-group--full-width' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    if (!attached) {
      return (
        <div
          ref={ref as React.Ref<HTMLDivElement>}
          role={role}
          className={groupClasses}
          style={{ gap: `${gap}px`, ...style }}
          {...rest}
        >
          {items}
        </div>
      );
    }

    return (
      <GlassSurface
        ref={ref}
        role={role}
        variant={variant}
        mode={mode}
        backdropSrc={backdropSrc}
        radius={resolvedRadius}
        blur={blur}
        refraction={refraction}
        dispersion={dispersion}
        specular={specular}
        tintColor={tintColor}
        tintOpacity={tintOpacity}
        hoverOverlay={hoverOverlay}
        clickAnimation={clickAnimation}
        elevation="md"
        className={groupClasses}
        style={style}
        {...rest}
      >
        {items.map((child, index) => (
          <Fragment key={index}>
            {index > 0 && (
              <GlassDivider
                orientation={orientation === 'horizontal' ? 'vertical' : 'horizontal'}
                variant="luminous"
                inset={orientation === 'horizontal' ? 8 : 10}
              />
            )}
            {child}
          </Fragment>
        ))}
      </GlassSurface>
    );
  }
);
