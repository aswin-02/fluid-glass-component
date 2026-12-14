import type { InputHTMLAttributes, ReactNode } from 'react';
import type { GlassFieldBaseProps } from '../shared/types';

export interface GlassNumberInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'value' | 'defaultValue' | 'onChange' | 'prefix'>,
    GlassFieldBaseProps {
  /** Controlled numeric value */
  value?: number;
  /** Initial uncontrolled numeric value */
  defaultValue?: number;
  /** Fired with the clamped/snapped numeric value */
  onChange?: (value: number) => void;
  /** Minimum value */
  min?: number;
  /** Maximum value */
  max?: number;
  /** Step increment (default: 1) */
  step?: number;
  /** Optional prefix adornment (e.g. '$') */
  prefix?: ReactNode;
  /** Optional suffix adornment (e.g. 'px') */
  suffix?: ReactNode;
  /** Displays increment/decrement buttons (default: true) */
  showSteppers?: boolean;
}
