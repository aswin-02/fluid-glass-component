import type { InputHTMLAttributes, ReactNode } from 'react';
import type {
  GlassMaterialConfig,
  GlassRenderMode,
  GlassVariant,
} from '../../../foundations';
import type { GlassFormSize } from '../shared/types';

export interface GlassCheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'onChange' | 'checked' | 'defaultChecked'>,
    GlassMaterialConfig {
  /** Controlled checked state */
  checked?: boolean;
  /** Initial uncontrolled checked state */
  defaultChecked?: boolean;
  /** Mixed / indeterminate state */
  indeterminate?: boolean;
  /** Fired when checked state changes */
  onChange?: (checked: boolean, event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Visible checkbox label */
  label?: ReactNode;
  /** Secondary description below the label */
  description?: ReactNode;
  /** Error message */
  error?: ReactNode;
  /** Size preset (default: 'md') */
  size?: GlassFormSize;
  /** Unchecked glass variant (default: 'dark') */
  variant?: GlassVariant;
  /** Checked glass variant (default: 'tinted') */
  activeVariant?: GlassVariant;
  /** Rendering engine */
  mode?: GlassRenderMode;
  /** Optional direct backdrop image URL */
  backdropSrc?: string;
}
