import type { ReactNode } from 'react';
import type { FluidGlassButtonProps } from '../FluidGlassButton';

export type GlassFabSize = 'sm' | 'md' | 'lg';
export type GlassFabPosition =
  | 'inline'
  | 'bottom-right'
  | 'bottom-left'
  | 'top-right'
  | 'top-left';

export interface GlassFloatingActionButtonProps
  extends Omit<FluidGlassButtonProps, 'size' | 'leftIcon' | 'rightIcon'> {
  /** Primary icon rendered inside the FAB */
  icon?: ReactNode;
  /** Optional text label that turns the FAB into an extended pill */
  label?: ReactNode;
  /** Forces extended layout when children or label are present */
  extended?: boolean;
  /** FAB dimension preset */
  size?: GlassFabSize;
  /** Fixed viewport corner placement or 'inline' (default: 'inline') */
  position?: GlassFabPosition;
  /** Viewport edge inset in px when position is fixed (default: 24) */
  offset?: number;
  /** Accessible label (required when icon-only without visible text) */
  'aria-label'?: string;
}
