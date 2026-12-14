import { forwardRef, useState } from 'react';
import { FluidGlassButton } from '../FluidGlassButton';
import type { GlassToggleButtonProps } from './types';
import './GlassToggleButton.css';

/**
 * Stateful Fluid Glass button supporting controlled and uncontrolled toggle
 * selection with `aria-pressed` semantics and luminous active styling.
 */
export const GlassToggleButton = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  GlassToggleButtonProps
>(function GlassToggleButton(
  {
    pressed: controlledPressed,
    defaultPressed = false,
    onPressedChange,
    variant = 'clear',
    activeVariant = 'tinted',
    tintColor,
    activeTintColor,
    tintOpacity,
    activeTintOpacity,
    icon,
    activeIcon,
    leftIcon,
    onClick,
    children,
    className = '',
    ...rest
  },
  ref
) {
  const [uncontrolledPressed, setUncontrolledPressed] = useState(defaultPressed);
  const isControlled = controlledPressed !== undefined;
  const isPressed = isControlled ? controlledPressed : uncontrolledPressed;

  const resolvedIcon = isPressed ? (activeIcon ?? icon) : icon;
  const resolvedLeftIcon = leftIcon ?? (children ? resolvedIcon : undefined);

  return (
    <FluidGlassButton
      ref={ref}
      aria-pressed={isPressed}
      data-pressed={isPressed ? 'true' : 'false'}
      variant={isPressed ? activeVariant : variant}
      tintColor={isPressed ? (activeTintColor ?? tintColor) : tintColor}
      tintOpacity={isPressed ? (activeTintOpacity ?? tintOpacity) : tintOpacity}
      leftIcon={resolvedLeftIcon}
      className={`fg-toggle-btn ${className}`.trim()}
      onClick={(e) => {
        const next = !isPressed;
        if (!isControlled) {
          setUncontrolledPressed(next);
        }
        onPressedChange?.(next);
        onClick?.(e);
      }}
      {...rest}
    >
      {children ?? resolvedIcon}
    </FluidGlassButton>
  );
});
