import type { InputHTMLAttributes, ReactNode } from 'react';
import type { GlassFieldBaseProps } from '../shared/types';

export interface GlassTextInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'defaultValue' | 'onChange'>,
    GlassFieldBaseProps {
  /** Controlled input value */
  value?: string;
  /** Initial uncontrolled input value */
  defaultValue?: string;
  /** Value change handler receiving the new string */
  onChange?: (value: string, event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Optional leading icon or adornment */
  leftIcon?: ReactNode;
  /** Optional trailing icon or adornment */
  rightIcon?: ReactNode;
  /** Shows a clear button when non-empty */
  clearable?: boolean;
  /** Called when the clear button is clicked */
  onClear?: () => void;
}
