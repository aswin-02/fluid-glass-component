import type { ReactNode } from 'react';
import type { FluidGlassButtonProps, FluidGlassSize } from '../FluidGlassButton';

export type GlassIconButtonSize = Exclude<FluidGlassSize, 'icon'>;

export interface GlassIconButtonProps
  extends Omit<
    FluidGlassButtonProps,
    'size' | 'leftIcon' | 'rightIcon' | 'children'
  > {
  /** Icon element rendered inside the button */
  icon?: ReactNode;
  /** Alternative to `icon` for JSX children usage */
  children?: ReactNode;
  /** Square button dimension preset */
  size?: GlassIconButtonSize;
  /** Optional status dot or count badge anchored to the top-right edge */
  badge?: ReactNode;
  /** Accessible label describing the icon action */
  'aria-label': string;
}
