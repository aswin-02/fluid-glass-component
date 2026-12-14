import type { HTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';
import type {
  GlassMaterialConfig,
  GlassRenderMode,
  GlassVariant,
} from '../../../foundations';
import type { GlassFormSize } from '../shared/types';

export interface GlassRadioProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'onChange' | 'checked' | 'defaultChecked'>,
    GlassMaterialConfig {
  /** Radio option value */
  value?: string;
  /** Controlled checked state (for standalone usage) */
  checked?: boolean;
  /** Initial uncontrolled checked state (for standalone usage) */
  defaultChecked?: boolean;
  /** Change handler */
  onChange?: (checked: boolean, event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Visible option label */
  label?: ReactNode;
  /** Optional secondary description */
  description?: ReactNode;
  /** Size preset */
  size?: GlassFormSize;
  /** Unchecked glass variant */
  variant?: GlassVariant;
  /** Checked glass variant */
  activeVariant?: GlassVariant;
  /** Rendering engine */
  mode?: GlassRenderMode;
  /** Optional direct backdrop image URL */
  backdropSrc?: string;
}

export interface GlassRadioGroupProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Controlled selected radio value */
  value?: string;
  /** Initial uncontrolled value */
  defaultValue?: string;
  /** Fired when selection changes */
  onChange?: (value: string) => void;
  /** Shared HTML name attribute for the radio group */
  name?: string;
  /** Group label */
  label?: ReactNode;
  /** Helper text below the group */
  helperText?: ReactNode;
  /** Validation error */
  error?: ReactNode;
  /** Layout axis (default: 'vertical') */
  orientation?: 'vertical' | 'horizontal';
  /** Disables all radios in the group */
  disabled?: boolean;
  /** Required marker */
  required?: boolean;
  /** Size preset propagated to child radios */
  size?: GlassFormSize;
  /** Glass variant propagated to child radios */
  variant?: GlassVariant;
  children: ReactNode;
}
