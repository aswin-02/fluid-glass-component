import type { ReactNode } from 'react';
import type { FluidGlassButtonProps, FluidGlassVariant } from '../FluidGlassButton';

export interface GlassToggleButtonProps extends FluidGlassButtonProps {
  /** Controlled pressed state */
  pressed?: boolean;
  /** Initial pressed state for uncontrolled usage */
  defaultPressed?: boolean;
  /** Called whenever the toggle state changes */
  onPressedChange?: (pressed: boolean) => void;
  /** Visual glass preset applied while pressed (default: 'tinted') */
  activeVariant?: FluidGlassVariant;
  /** Optional tint color override while pressed */
  activeTintColor?: string;
  /** Optional tint opacity override while pressed */
  activeTintOpacity?: number;
  /** Leading icon when unpressed */
  icon?: ReactNode;
  /** Leading icon when pressed (falls back to `icon`) */
  activeIcon?: ReactNode;
}
