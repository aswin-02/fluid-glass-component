import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type {
  GlassMaterialConfig,
  GlassRenderMode,
  GlassVariant,
} from '../../../foundations';
import type { GlassFormSize } from '../shared/types';

export interface GlassSwitchProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'>,
    GlassMaterialConfig {
  /** Controlled switch state */
  checked?: boolean;
  /** Initial uncontrolled switch state */
  defaultChecked?: boolean;
  /** Fired when the switch toggles */
  onChange?: (checked: boolean) => void;
  /** Visible switch label */
  label?: ReactNode;
  /** Secondary description */
  description?: ReactNode;
  /** Label placement relative to the switch track (default: 'end') */
  labelPosition?: 'start' | 'end';
  /** Optional icon inside the thumb when active */
  checkedIcon?: ReactNode;
  /** Optional icon inside the thumb when inactive */
  uncheckedIcon?: ReactNode;
  /** Size preset (default: 'md') */
  size?: GlassFormSize;
  /** Off-state glass variant (default: 'dark') */
  variant?: GlassVariant;
  /** On-state glass variant (default: 'tinted') */
  activeVariant?: GlassVariant;
  /** Rendering engine */
  mode?: GlassRenderMode;
  /** Optional direct backdrop image URL */
  backdropSrc?: string;
  /** Optional form field name rendered as a hidden input */
  name?: string;
}
