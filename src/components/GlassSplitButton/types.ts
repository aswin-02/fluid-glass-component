import type { MouseEvent, ReactNode } from 'react';
import type { GlassMaterialConfig, GlassRenderMode, GlassVariant } from '../../foundations';

export type GlassSplitButtonSize = 'sm' | 'md' | 'lg';

export interface GlassSplitButtonItem {
  /** Unique identifier for the menu item */
  id: string;
  /** Visible item label */
  label: ReactNode;
  /** Optional leading icon */
  icon?: ReactNode;
  /** Optional secondary helper text */
  description?: ReactNode;
  /** Disables selection for this item */
  disabled?: boolean;
  /** Highlights the action as destructive */
  danger?: boolean;
  /** Callback fired when the item is chosen */
  onSelect?: () => void;
}

export interface GlassSplitButtonProps extends GlassMaterialConfig {
  /** Label of the primary action button */
  children: ReactNode;
  /** Visual glass preset */
  variant?: GlassVariant;
  /** Predefined sizing */
  size?: GlassSplitButtonSize;
  /** Rendering engine */
  mode?: GlassRenderMode;
  /** Optional direct backdrop image URL */
  backdropSrc?: string;
  /** Corner radius in CSS px or 'pill' (default: 'pill') */
  radius?: number | 'pill';
  /** Optional leading icon on the primary segment */
  leftIcon?: ReactNode;
  /** Disables both primary and secondary segments */
  disabled?: boolean;
  /** Shows a loading spinner on the primary segment */
  loading?: boolean;
  /** Handler for the primary button click */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Built-in menu items rendered inside a GlassPanel popover */
  items?: GlassSplitButtonItem[];
  /** Custom menu content rendered instead of `items` */
  menuContent?: ReactNode;
  /** Controlled menu open state */
  open?: boolean;
  /** Uncontrolled initial open state */
  defaultOpen?: boolean;
  /** Called whenever menu open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Horizontal alignment of the dropdown menu */
  menuAlign?: 'start' | 'end';
  /** Accessible label for the dropdown toggle segment */
  menuAriaLabel?: string;
  /** Extra CSS class on the outer wrapper */
  className?: string;
}
