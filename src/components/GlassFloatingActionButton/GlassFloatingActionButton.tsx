import { forwardRef } from 'react';
import { FluidGlassButton } from '../FluidGlassButton';
import type {
  GlassFabPosition,
  GlassFloatingActionButtonProps,
} from './types';
import './GlassFloatingActionButton.css';

function getPositionStyle(
  position: GlassFabPosition,
  offset: number
): React.CSSProperties {
  switch (position) {
    case 'bottom-right':
      return { bottom: offset, right: offset };
    case 'bottom-left':
      return { bottom: offset, left: offset };
    case 'top-right':
      return { top: offset, right: offset };
    case 'top-left':
      return { top: offset, left: offset };
    case 'inline':
    default:
      return {};
  }
}

/**
 * Elevated Fluid Glass Floating Action Button (FAB) supporting circular
 * icon-only and extended pill modes with optional viewport corner anchoring.
 */
export const GlassFloatingActionButton = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  GlassFloatingActionButtonProps
>(function GlassFloatingActionButton(
  {
    icon,
    label,
    extended,
    size = 'md',
    position = 'inline',
    offset = 24,
    variant = 'frosted',
    radius = 'pill',
    refraction = 1.2,
    specular = 0.25,
    hoverOverlay = true,
    clickAnimation = true,
    rippleEnabled = true,
    children,
    style,
    className = '',
    ...rest
  },
  ref
) {
  const textContent = label ?? children;
  const isExtended = Boolean(extended ?? textContent);
  const positionStyle = getPositionStyle(position, offset);

  return (
    <FluidGlassButton
      ref={ref}
      size={isExtended ? size : 'icon'}
      variant={variant}
      radius={radius}
      refraction={refraction}
      specular={specular}
      hoverOverlay={hoverOverlay}
      clickAnimation={clickAnimation}
      rippleEnabled={rippleEnabled}
      leftIcon={isExtended ? icon : undefined}
      className={[
        'fg-fab',
        `fg-fab--${size}`,
        isExtended ? 'fg-fab--extended' : '',
        position !== 'inline' ? 'fg-fab--fixed' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ ...positionStyle, ...style }}
      {...rest}
    >
      {isExtended ? textContent : icon}
    </FluidGlassButton>
  );
});
