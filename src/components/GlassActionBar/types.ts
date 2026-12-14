import type { MouseEvent, ReactNode } from 'react';
import type { GlassContainerProps } from '../../foundations';

export type GlassActionBarPosition = 'inline' | 'top' | 'bottom';

export interface GlassActionBarItem {
  /** Unique identifier */
  id: string;
  /** Visible text label (omit for icon-only button) */
  label?: ReactNode;
  /** Optional icon */
  icon?: ReactNode;
  /** Highlights item as active/selected */
  active?: boolean;
  /** Disables the action */
  disabled?: boolean;
  /** Renders a subtle vertical divider before this action */
  dividerBefore?: boolean;
  /** Accessible label for icon-only actions */
  'aria-label'?: string;
  /** Click callback */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

export interface GlassActionBarProps
  extends Omit<GlassContainerProps, 'children'> {
  /** Declarative list of toolbar actions */
  actions?: GlassActionBarItem[];
  /** Custom slot rendered on the leading side */
  leading?: ReactNode;
  /** Custom slot rendered in the center */
  center?: ReactNode;
  /** Custom slot rendered on the trailing side */
  trailing?: ReactNode;
  /** Freeform toolbar content */
  children?: ReactNode;
  /** Viewport pinning mode or 'inline' (default: 'inline') */
  position?: GlassActionBarPosition;
  /** Distance from top/bottom edge in px when pinned (default: 24) */
  offset?: number;
  /** Compact toolbar spacing */
  dense?: boolean;
}
