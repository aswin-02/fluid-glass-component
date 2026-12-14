import type { HTMLAttributes } from 'react';
import type { GlassFieldBaseProps } from '../shared/types';

export interface GlassDatePickerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>,
    GlassFieldBaseProps {
  /** Controlled ISO date string (`YYYY-MM-DD`) */
  value?: string;
  /** Initial uncontrolled ISO date string (`YYYY-MM-DD`) */
  defaultValue?: string;
  /** Fired when a date is selected or cleared */
  onChange?: (value: string | undefined) => void;
  /** Minimum selectable ISO date (`YYYY-MM-DD`) */
  minDate?: string;
  /** Maximum selectable ISO date (`YYYY-MM-DD`) */
  maxDate?: string;
  /** Custom predicate disabling specific ISO dates */
  isDateDisabled?: (isoDate: string) => boolean;
  /** Custom display formatter */
  formatDisplay?: (isoDate: string) => string;
  /** Placeholder when empty */
  placeholder?: string;
  /** Allows clearing the selected date */
  clearable?: boolean;
  /** Optional form field name */
  name?: string;
}
