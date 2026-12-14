import type { HTMLAttributes } from 'react';
import type { GlassSelectOption } from '../GlassSelect';
import type { GlassFieldBaseProps } from '../shared/types';

export interface GlassMultiSelectProps<T extends string = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>,
    GlassFieldBaseProps {
  /** Selectable options */
  options: Array<GlassSelectOption<T>>;
  /** Controlled array of selected values */
  value?: T[];
  /** Initial uncontrolled selected values */
  defaultValue?: T[];
  /** Fired when selected values change */
  onChange?: (values: T[]) => void;
  /** Placeholder when empty */
  placeholder?: string;
  /** Maximum chip pills shown before collapsing into `+N` */
  maxTags?: number;
  /** Shows a filter input inside the dropdown */
  searchable?: boolean;
  /** Allows clearing all selected items */
  clearable?: boolean;
  /** Optional form field name */
  name?: string;
}
