import type { HTMLAttributes, ReactNode } from 'react';
import type { GlassFieldBaseProps } from '../shared/types';

export interface GlassSelectOption<T extends string = string> {
  /** Option value */
  value: T;
  /** Visible option label */
  label: ReactNode;
  /** Disables selection for this option */
  disabled?: boolean;
  /** Optional description rendered below the label */
  description?: ReactNode;
  /** Optional leading icon */
  icon?: ReactNode;
}

export interface GlassSelectProps<T extends string = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>,
    GlassFieldBaseProps {
  /** Selectable options */
  options: Array<GlassSelectOption<T>>;
  /** Controlled selected value */
  value?: T;
  /** Initial uncontrolled value */
  defaultValue?: T;
  /** Fired when selection changes */
  onChange?: (value: T | undefined) => void;
  /** Placeholder shown when no option is selected */
  placeholder?: string;
  /** Allows clearing the selected value */
  clearable?: boolean;
  /** Controlled popup open state */
  open?: boolean;
  /** Fired when popup open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Optional form field name */
  name?: string;
}
