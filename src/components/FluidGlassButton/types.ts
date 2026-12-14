import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type {
  GlassBackdropState,
  GlassProviderProps,
  GlassRenderMode,
  GlassVariant,
} from '../../foundations';

export type FluidGlassVariant = GlassVariant;
export type FluidGlassSize = 'sm' | 'md' | 'lg' | 'icon';
export type FluidGlassRenderMode = GlassRenderMode;
export type FluidGlassBackdropState = GlassBackdropState;
export type FluidGlassProviderProps = GlassProviderProps;

export interface FluidGlassButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Button label or custom content */
  children?: ReactNode;
  /** Visual glass preset */
  variant?: FluidGlassVariant;
  /** Predefined button sizing */
  size?: FluidGlassSize;
  /** Rendering engine: 'auto' uses WebGL when a backdrop texture is available, else CSS */
  mode?: FluidGlassRenderMode;
  /** Optional direct backdrop image URL (overrides GlassProvider backdrop) */
  backdropSrc?: string;
  /** Border radius in pixels, or 'pill' for full capsule rounding (default: 'pill') */
  radius?: number | 'pill';
  /** Frosted blur strength multiplier */
  blur?: number;
  /** Edge lens refraction intensity */
  refraction?: number;
  /** Subtle RGB chromatic dispersion along the refracted rim */
  dispersion?: number;
  /** Rim & caustic specular highlight intensity */
  specular?: number;
  /** Optional tint color (CSS hex or rgb/rgba) */
  tintColor?: string;
  /** Tint opacity (0 to 1) */
  tintOpacity?: number;
  /** Optional leading icon */
  leftIcon?: ReactNode;
  /** Optional trailing icon */
  rightIcon?: ReactNode;
  /** Shows a subtle spinner and disables interaction */
  loading?: boolean;
  /** Enables pointer-tracking hover sheen overlay and hover lift */
  hoverOverlay?: boolean;
  /** Enables spring compression and bounce-off click animation */
  clickAnimation?: boolean;
  /** Show outward waves on click (default false). */
  rippleEnabled?: boolean;
  /** Outer wave reach in CSS pixels (default 88, 0 disables just the wave). */
  rippleDistance?: number;
  /** Accessible label (recommended for size="icon") */
  'aria-label'?: string;
}
