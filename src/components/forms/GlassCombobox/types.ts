import type { HTMLAttributes } from 'react';
import type { GlassSelectOption } from '../GlassSelect';
import type { GlassFieldBaseProps } from '../shared/types';

export interface GlassComboboxProps<T extends string = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>,
    GlassFieldBaseProps {
  /** Available options */
  options: Array<GlassSelectOption<T>>;
  /** Controlled selected value */
  value?: T;
  /** Initial uncontrolled value */
  defaultValue?: T;
  /** Fired when an option (or custom value) is committed */
  onChange?: (value: T | undefined) => void;
  /** Fired when the text query changes */
  onInputChange?: (query: string) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Allows committing typed text that is not in `options` */
  allowCustomValue?: boolean;
  /** Shows a clear button when non-empty */
  clearable?: boolean;
  /** Message when no options match */
  emptyText?: string;
  /** Optional form field name */
  name?: string;
}
